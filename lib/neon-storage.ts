import "server-only";
import {
  S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand,
  ListObjectsV2Command, type GetObjectCommandOutput,
} from "@aws-sdk/client-s3";
import type { ObjectWriter } from "./neon-files";

import { readPrivateStorageConfig, type PrivateStorageConfig } from "./private-storage-config";

let connection: { client:S3Client; config:PrivateStorageConfig } | undefined;
function objectStorage() {
  if (connection) return connection;
  const config=readPrivateStorageConfig();
  const client=new S3Client({region:config.region,endpoint:config.endpoint,forcePathStyle:true,
    credentials:{accessKeyId:config.accessKeyId,secretAccessKey:config.secretAccessKey},maxAttempts:2});
  return (connection={client,config});
}
const s3=()=>objectStorage().client;
const bucket=()=>objectStorage().config.bucket;
export const privateStorageProvider=()=>objectStorage().config.provider;

export const neonStorageWriter: ObjectWriter = {
  async put(key, bytes, contentType) {
    await s3().send(new PutObjectCommand({
      Bucket: bucket(), Key: key, Body: bytes, ContentType: contentType,
    }));
  },
  async delete(key) {
    await s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key }));
  },
};

export async function listNeonObjects(prefix: string) {
  let continuationToken: string | undefined;
  const objects: Array<{ key: string; size: number; uploadedAt: string }> = [];
  do {
    const page = await s3().send(new ListObjectsV2Command({
      Bucket: bucket(), Prefix: prefix, ContinuationToken: continuationToken, MaxKeys: 1000,
    }));
    for (const object of page.Contents ?? []) {
      if (object.Key) objects.push({
        key: object.Key,
        size: object.Size ?? 0,
        uploadedAt: object.LastModified?.toISOString() ?? "",
      });
    }
    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);
  return objects;
}

export async function readNeonObject(key: string, range?: string): Promise<GetObjectCommandOutput> {
  return s3().send(new GetObjectCommand({
    Bucket: bucket(), Key: key,
    ...(range && /^bytes=\d+-\d*$/.test(range) ? { Range: range } : {}),
  }));
}

export async function checkNeonStorage() {
  await s3().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: 'healthcheck/', MaxKeys: 1 }));
}
