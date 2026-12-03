import assert from 'node:assert/strict';
import test from 'node:test';
import {readPrivateStorageConfig} from '../lib/private-storage-config.ts';
const r2={DJYS_STORAGE_PROVIDER:'r2', DJYS_R2_ACCOUNT_ID:'0123456789abcdef0123456789abcdef',DJYS_R2_ACCESS_KEY_ID:'fake-read-key',DJYS_R2_SECRET_ACCESS_KEY:'fake-read-secret'};
test('explicit R2 targets only the authenticated DJ YS bucket via official HTTPS',()=>{
 const x=readPrivateStorageConfig(r2);
 assert.equal(x.endpoint,'https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com/');
 assert.equal(x.bucket,'dj-ys-files'); assert.equal(x.region,'auto');
 assert.equal(readPrivateStorageConfig({...r2,DJYS_R2_JURISDICTION:'eu'}).endpoint,'https://0123456789abcdef0123456789abcdef.eu.r2.cloudflarestorage.com/');
});
test('nothing falls back to another provider when R2 is incompletely configured',()=>{
 assert.throws(()=>readPrivateStorageConfig({...r2,DJYS_R2_ACCOUNT_ID:'unverified.invalid'}),/account ID/);
 assert.throws(()=>readPrivateStorageConfig({...r2,DJYS_R2_ACCESS_KEY_ID:''}),/credentials/);
 assert.throws(()=>readPrivateStorageConfig({...r2,DJYS_R2_JURISDICTION:'garbage'}),/jurisdiction/);
 assert.throws(()=>readPrivateStorageConfig({DJYS_STORAGE_PROVIDER:'malformed'}),/provider/);
});
test('default Neon adapter preserves the same endpoint and bucket and rejects arbitrary URLs',()=>{
 const env={AWS_ENDPOINT_URL_S3:'https://objects.neon.tech',AWS_ACCESS_KEY_ID:'test',AWS_SECRET_ACCESS_KEY:'test'};
 assert.equal(readPrivateStorageConfig(env).bucket,'dj-ys-private');
 assert.throws(()=>readPrivateStorageConfig({...env,AWS_ENDPOINT_URL_S3:'https://objects.neon.tech@outside.invalid'}),/Neon HTTPS/);
});

test('explicit selection permits the dedicated private media bucket only alongside the legacy bucket',()=>{
 assert.equal(readPrivateStorageConfig({...r2,DJYS_R2_BUCKET:'dj-ys-media'}).bucket,'dj-ys-media');
 assert.equal(readPrivateStorageConfig({...r2,DJYS_R2_BUCKET:'dj-ys-files'}).bucket,'dj-ys-files');
 for (const bucket of ['another-project','../dj-ys-media','https://outside.invalid/dj-ys-media','DJ-YS-MEDIA','']) {
   assert.throws(()=>readPrivateStorageConfig({...r2,DJYS_R2_BUCKET:bucket}),/bucket name/);
 }
});
