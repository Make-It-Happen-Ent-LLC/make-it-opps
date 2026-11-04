import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const archiveDirectory = path.join(root, 'private-assets', 'archive');
const siteUrl = (process.env.DJYS_SITE_URL ?? '').replace(/\/$/, '');
const sitesAuthorization = process.env.DJYS_SITES_AUTH ?? '';

if (!siteUrl) throw new Error('DJYS_SITE_URL is required.');

const names = (await readdir(archiveDirectory)).sort();
if (names.length !== 87) throw new Error(`Expected 87 private assets, found ${names.length}.`);

const headersFor = (name) => ({
  ...(sitesAuthorization ? { 'OAI-Sites-Authorization': `Bearer ${sitesAuthorization}` } : {}),
  'content-type': name.endsWith('.mp4') ? 'video/mp4' : 'image/webp',
  'x-djys-asset-name': name,
});

async function upload(name) {
  const filePath = path.join(archiveDirectory, name);
  const [body, details] = await Promise.all([readFile(filePath), stat(filePath)]);
  const response = await fetch(`${siteUrl}/api/admin/assets`, {
    method: 'POST',
    headers: headersFor(name),
    body,
  });
  if (!response.ok) {
    const message = (await response.text()).slice(0, 300);
    throw new Error(`${name}: upload failed (${response.status}) ${message}`);
  }
  return details.size;
}

let nextIndex = 0;
let uploaded = 0;
let uploadedBytes = 0;

async function worker() {
  while (nextIndex < names.length) {
    const name = names[nextIndex++];
    const size = await upload(name);
    uploadedBytes += size;
    uploaded += 1;
    process.stdout.write(`\rStored ${uploaded}/${names.length} private assets`);
  }
}

await Promise.all(Array.from({ length: 3 }, () => worker()));
process.stdout.write('\n');

const verificationName = names[0];
const verification = await fetch(`${siteUrl}/api/admin/assets/${encodeURIComponent(verificationName)}`, {
  headers: sitesAuthorization ? { 'OAI-Sites-Authorization': `Bearer ${sitesAuthorization}`, range: 'bytes=0-31' } : { range: 'bytes=0-31' },
});
if (verification.status !== 206) {
  throw new Error(`Private retrieval verification failed (${verification.status}).`);
}

console.log(`Private R2 archive ready: ${uploaded} assets, ${uploadedBytes} bytes.`);
