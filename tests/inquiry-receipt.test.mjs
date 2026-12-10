import assert from 'node:assert/strict';
import test from 'node:test';
import { readInquiryReceipt } from '../lib/inquiry-receipt.ts';

test('only durable created or duplicate inquiry receipts advance',async()=>{
  assert.deepEqual(await readInquiryReceipt(Response.json({ok:true,leadId:12,message:'Saved.',emailStatus:'skipped'},{status:201})),{leadId:12,message:'Saved.'});
  assert.deepEqual(await readInquiryReceipt(Response.json({ok:true,leadId:12,duplicate:true})),{leadId:12});
});
test('a nonreceipt 2xx preserves the retry/error path',async()=>{
  for(const payload of [{ok:false,leadId:12},{ok:true}, {}, null, [], {ok:true,leadId:'12'}, {ok:true,leadId:0}, {ok:true,leadId:1.25}]){
    await assert.rejects(readInquiryReceipt(Response.json(payload)),/could not confirm receipt.*same details/);
  }
  await assert.rejects(readInquiryReceipt(new Response('<html>Missing receipt</html>')),/could not confirm receipt/);
});
test('non-success HTTP returns genuine server feedback and never a receipt',async()=>{
  await assert.rejects(readInquiryReceipt(Response.json({error:'Temporarily unavailable.'},{status:503})),/Temporarily unavailable/);
  await assert.rejects(readInquiryReceipt(Response.json({ok:true,leadId:12},{status:500})),/could not be saved/);
});
