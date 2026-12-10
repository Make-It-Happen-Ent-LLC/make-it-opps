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

test('Vercel Preview uses the dedicated bucket only, even when NODE_ENV is production',()=>{
 const config=readPrivateStorageConfig({...r2,VERCEL_ENV:'preview',NODE_ENV:'production',DJYS_R2_BUCKET:'dj-ys-preview-private'});
 assert.equal(config.provider,'r2');
 assert.equal(config.bucket,'dj-ys-preview-private');
 assert.equal(config.endpoint,'https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com/');
 for (const bucket of [undefined,'','dj-ys-files','dj-ys-media','dj-ys-preview-private ','another-bucket']) {
   assert.throws(()=>readPrivateStorageConfig({...r2,VERCEL_ENV:'preview',DJYS_R2_BUCKET:bucket}),/Preview requires the dedicated R2 bucket name/);
 }
});
test('all non-Preview contexts reject the Preview bucket without changing legacy R2 support',()=>{
 for (const env of [undefined,'production','development','PREVIEW',' preview','staging']) {
   assert.throws(()=>readPrivateStorageConfig({...r2,VERCEL_ENV:env,DJYS_R2_BUCKET:'dj-ys-preview-private'}),/Unsupported DJ YS R2 bucket name/);
   assert.equal(readPrivateStorageConfig({...r2,VERCEL_ENV:env}).bucket,'dj-ys-files');
   assert.equal(readPrivateStorageConfig({...r2,VERCEL_ENV:env,DJYS_R2_BUCKET:'dj-ys-media'}).bucket,'dj-ys-media');
 }
});
test('Preview without explicit R2 selection retains the Neon provider rules',()=>{
 const config=readPrivateStorageConfig({VERCEL_ENV:'preview',AWS_ENDPOINT_URL_S3:'https://objects.neon.tech',AWS_ACCESS_KEY_ID:'test',AWS_SECRET_ACCESS_KEY:'test'});
 assert.equal(config.provider,'neon');
 assert.equal(config.bucket,'dj-ys-private');
});
