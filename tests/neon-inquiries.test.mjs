import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import * as schema from '../db/neon-schema.ts';
import { persistNeonInquiry } from '../lib/neon-inquiries.ts';

const migration = readFileSync(new URL('../drizzle/neon/0000_past_molten_man.sql', import.meta.url), 'utf8');
const input = {
  firstName: 'Test', lastName: 'Guest', email: ' Test@EXAMPLE.test ', phone: null, company: 'Fixture LLC',
  city: 'Minneapolis', eventType: 'Corporate event', eventDate: '2027-05-01', venue: 'Test venue',
  guestCount: 100, budgetRange: '$5K+', details: 'A test inquiry', source: 'website', sourcePage: '/services',
  submissionKey: 'test-neon-inquiry-0001', utmSource: 'newsletter', utmMedium: 'email', utmCampaign: 'test',
  utmContent: null, referrer: null,
};

async function withDatabase(fn) {
 const client = new PGlite();
 try { await client.exec(migration); return await fn(client,drizzle(client,{schema})); }
 finally { await client.close(); }
}

const count = async (client,table) => Number((await client.query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n);

test('Neon inquiry creates complete CRM graph once and preserves duplicate idempotency', async () => withDatabase(async (client,db) => {
 const created=await persistNeonInquiry(db,input);
 assert.ok(created.leadId>0);
 assert.deepEqual(created.duplicate,false);
 for(const table of ['contacts','client_groups','leads','tasks','attribution_touches','audit_events']) assert.equal(await count(client,table),1,table);
 const [lead] = (await client.query('SELECT event_type,priority,guest_count,submission_key FROM leads')).rows;
 assert.deepEqual({...lead},{event_type:'Corporate event',priority:'high',guest_count:100,submission_key:input.submissionKey});
 assert.equal((await client.query('SELECT email FROM contacts')).rows[0].email,'test@example.test');
 const repeated=await persistNeonInquiry(db,{...input, firstName:'Different Name'});
 assert.deepEqual(repeated,{leadId:created.leadId,duplicate:true});
 for(const table of ['contacts','client_groups','leads','tasks','attribution_touches','audit_events']) assert.equal(await count(client,table),1,`${table} after replay`);
 assert.equal((await client.query('SELECT first_name FROM contacts')).rows[0].first_name,'Test');
}));

test('Neon inquiry database error rolls back all contact, group and lead writes', async () => withDatabase(async (client,db) => {
 await client.exec("ALTER TABLE tasks ADD CONSTRAINT reject_rollback CHECK (title NOT LIKE '%Rollback%')");
 await assert.rejects(persistNeonInquiry(db,{...input,company:null,firstName:'Rollback',submissionKey:'neon-rollback-0002'}), (error) => /constraint/i.test(error.cause?.message ?? ""));
 for(const table of ['contacts','client_groups','leads','tasks','attribution_touches','audit_events']) assert.equal(await count(client,table),0,`${table} rolled back`);
}));

test('anonymous returning inquiries cannot change saved contact details, even with nonblank replacements', async () => withDatabase(async (client,db) => {
 await persistNeonInquiry(db,{...input,phone:'555-0100'});
 await persistNeonInquiry(db,{...input,submissionKey:'test-neon-inquiry-0002',lastName:'',phone:null,company:'',city:undefined});
 const [contact] = (await client.query('SELECT last_name,phone,company,city FROM contacts')).rows;
 assert.deepEqual({...contact},{last_name:'Guest',phone:'555-0100',company:'Fixture LLC',city:'Minneapolis'});
 await persistNeonInquiry(db,{...input,submissionKey:'test-neon-inquiry-space',lastName:'  ',phone:' ',company:' ',city:' '});
 const [unchanged] = (await client.query('SELECT last_name,phone,company,city FROM contacts')).rows;
 assert.deepEqual({...unchanged},{...contact});
 await persistNeonInquiry(db,{...input,submissionKey:'test-neon-inquiry-0003',firstName:'Forged',lastName:'Updated',phone:'555-0101',company:'New company',city:'Chicago'});
 const [updated] = (await client.query('SELECT last_name,phone,company,city FROM contacts')).rows;
 assert.deepEqual({...updated},{...contact});
 assert.equal((await client.query('SELECT first_name FROM contacts')).rows[0].first_name,'Test');
 assert.equal(await count(client,'lead_notes'),3);
 assert.equal(await count(client,'leads'),4);
}));
