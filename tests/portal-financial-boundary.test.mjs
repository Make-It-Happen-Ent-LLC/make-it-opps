import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { env } from 'cloudflare:workers';

// Runs the real built Worker against an isolated SQLite-backed D1 adapter.
// No production binding, credential, email recipient or network access is used.
function localD1(sqlite) {
  const prepare = (sql, parameters = []) => ({
    bind: (...values) => prepare(sql, values),
    async all() { return { success: true, results: sqlite.prepare(sql).all(...parameters), meta: {} }; },
    async raw() { const statement = sqlite.prepare(sql); statement.setReturnArrays(true); return statement.all(...parameters); },
    async first(column) { const row = sqlite.prepare(sql).get(...parameters); return column ? row?.[column] ?? null : row ?? null; },
    async run() { const result = sqlite.prepare(sql).run(...parameters); return { success: true, results: [], meta: { changes: result.changes, last_row_id: result.lastInsertRowid } }; },
  });
  return {
    prepare,
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.all());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
}

test('built Sites role boundary preserves client finances and removes planner financial fields', async () => {
const sqlite=new DatabaseSync(':memory:');
for(const migration of ['0000_djys_operating_system.sql','0001_operating_defaults.sql','0002_mcp_security.sql', '0003_command_retry_uniqueness.sql']) sqlite.exec(readFileSync(`drizzle/${migration}`,'utf8'));
const binding=localD1(sqlite);env.DB=binding;
for(const key of ['ADMIN_EMAILS','RESEND_API_KEY','RESEND_FROM_EMAIL','INQUIRY_NOTIFICATION_EMAIL','CONTRACT_WEBHOOK_URL','CONTRACT_WEBHOOK_SECRET','GOOGLE_CALENDAR_WEBHOOK_URL']) delete process.env[key];
globalThis.fetch=async()=>{throw Error('Network disabled for local acceptance fixture')};
const {default:worker}=await import('../dist/server/index.js');
const owner='fixture-owner@example.test',client='fixture-client@example.test',planner='fixture-planner@example.test',other='fixture-stranger@example.test';
sqlite.prepare('INSERT INTO staff_members(email,display_name,role,active) VALUES (?,?,?,1)').run(owner,'Fixture Owner','owner');
sqlite.prepare('INSERT INTO staff_members(email,display_name,role,active) VALUES (?,?,?,1)').run('fixture-content@example.test','Fixture Content','content');
const results=[];
async function call(path,{email,body}={}){
 const response=await worker.fetch(new Request(`https://fixture.chatgpt.site${path}`,{method:body?'POST':'GET',headers:{...(email?{'oai-authenticated-user-email':email}:{}),...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),{DB:binding,ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
 const text=await response.text();let data;try{data=JSON.parse(text)}catch{data=text};return {status:response.status,data,headers:response.headers};
}
function check(name,actual,expected){assert.equal(actual,expected,`${name}: ${JSON.stringify(actual)}`);results.push({name,status:'pass'});}
const anon=await call('/api/admin/snapshot');check('anonymous admin blocked',anon.status,401);
const stranger=await call('/api/admin/snapshot',{email:other});check('signed-in nonstaff admin blocked',stranger.status,401);
const snapshot=await call('/api/admin/snapshot',{email:owner});check('fixture owner can read operational snapshot',snapshot.status,200);
const incoming=await call('/api/inquiries',{body:{firstName:'Fixture',lastName:'Client',email:client,eventType:'Wedding',eventDate:'2027-07-17',submissionKey:'fixture-v34-booking-path-01',consent:true}});check('local inquiry accepted',incoming.status,201);const leadId=incoming.data.leadId;
const denied=await call('/api/admin/command',{email:'fixture-content@example.test',body:{type:'lead.stage',leadId,stage:'qualified'}});check('content staff cannot qualify leads',denied.status,403);
const qualified=await call('/api/admin/command',{email:owner,body:{type:'lead.stage',leadId,stage:'qualified'}});check('owner qualifies local lead',qualified.status,200);
const priced=await call('/api/admin/command',{email:owner,body:{type:'package.create',name:'Fixture Package',audience:'wedding',description:'Synthetic acceptance fixture only',baseAmountCents:120000}});check('local trusted package created',priced.status,200);
const draft=await call('/api/admin/command',{email:owner,body:{type:'proposal.create',leadId,packageId:priced.data.result.id}});check('local proposal created',draft.status,200);const proposal=draft.data.result;
const sent=await call('/api/admin/command',{email:owner,body:{type:'proposal.status',proposalId:proposal.id,status:'sent'}});check('local proposal marked sent without email',sent.status,200);
const accepted=await call('/api/proposals/respond',{body:{token:proposal.publicToken,action:'accept'}});check('local proposal accepted',accepted.status,200);check('external contract handoff remains disabled',accepted.data.contractHandoff,'not_configured');
const booked=await call('/api/admin/command',{email:owner,body:{type:'booking.create',leadId,eventDate:'2027-07-17',depositAmountCents:30000}});check('local accepted proposal creates booking',booked.status,200);const booking=booked.data.result;check('booking uses server proposal total',booking.totalAmountCents,120000);
const groupId=booking.clientGroupId;
for(const [email,role] of [[client,'client'],[planner,'planner']]) sqlite.prepare("INSERT INTO portal_memberships(client_group_id,email,role,status) VALUES (?,?,?,'invited')").run(groupId,email,role);
const clientPortal=await call('/api/portal/snapshot',{email:client});check('invited fixture client opens portal',clientPortal.status,200);check('invitation becomes accepted locally',sqlite.prepare('SELECT status FROM portal_memberships WHERE email=?').get(client).status,'accepted');
const uninvited=await call('/api/portal/snapshot',{email:other});check('uninvited signed-in identity cannot read portal',uninvited.status,404);
const music=await call('/api/portal/command',{email:client,body:{type:'music.add',bookingId:booking.id,song:'Fixture song',requestType:'must_play'}});check('invited client can save music locally',music.status,200);
const wrongBooking=await call('/api/portal/command',{email:client,body:{type:'music.add',bookingId:9999,song:'Fixture song',requestType:'must_play'}});check('client cannot mutate another booking',wrongBooking.status,404);
sqlite.prepare("INSERT INTO payment_schedules(booking_id,label,amount_cents,due_at) VALUES (?,?,?,?)").run(booking.id,'Fixture deposit',30000,'2027-06-01');
const plannerPortal=await call('/api/portal/snapshot',{email:planner});check('planner operational portal available',plannerPortal.status,200);
const plannerBooking=plannerPortal.data.snapshot.bookings[0];
for(const field of ['totalAmountCents','balanceDueCents','paymentStatus','payments']) assert.equal(Object.hasOwn(plannerBooking,field),false,`planner response must omit ${field}`);
const clientAgain=await call('/api/portal/snapshot',{email:client});
assert.equal(clientAgain.data.snapshot.bookings[0].totalAmountCents,120000);
assert.equal(clientAgain.data.snapshot.bookings[0].payments[0].amountCents,30000);
const plannerMusic=await call('/api/portal/command',{email:planner,body:{type:'music.add',bookingId:booking.id,song:'Planner fixture song',requestType:'play_if_possible'}});
assert.equal(plannerMusic.status,200);
for(const field of ['totalAmountCents','balanceDueCents','paymentStatus','payments']) assert.equal(Object.hasOwn(plannerMusic.data.snapshot.bookings[0],field),false,`planner command response must omit ${field}`);
const ownerAgain=await call('/api/admin/snapshot',{email:owner});
assert.equal(ownerAgain.data.snapshot.bookings[0].totalAmountCents,120000);
sqlite.close();delete env.DB;

});
