import "server-only";
import {
  S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand,
  ListObjectsV2Command, type GetObjectCommandOutput,
} from "@aws-sdk/client-s3";
import type { ObjectWriter } from "./neon-files";

const BUCKET = "dj-ys-private";
let client: S3Client | null = null;

/** Private Neon branch S3 API; all credentials remain server-side in Vercel Preview. */
function s3(): S3Client {
  if (client) return client;
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION || "us-east-1";
  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Neon private object storage credentials are not configured");
  }
  const parsed = new URL(endpoint);
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".neon.tech")) {
    throw new Error("Private object storage endpoint must be Neon HTTPS");
  }
  client = new S3Client({
    region,
    endpoint: parsed.toString(),
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
    maxAttempts: 2,
  });
  return client;
}

export const neonStorageWriter: ObjectWriter = {
  async put(key, bytes, contentType) {
    await s3().send(new PutObjectCommand({
      Bucket: BUCKET, Key: key, Body: bytes, ContentType: contentType,
    }));
  },
  async delete(key) {
    await s3().send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  },
};

export async function listNeonObjects(prefix: string) {
  let continuationToken: string | undefined;
  const objects: Array<{ key: string; size: number; uploadedAt: string }> = [];
  do {
    const page = await s3().send(new ListObjectsV2Command({
      Bucket: BUCKET, Prefix: prefix, ContinuationToken: continuationToken, MaxKeys: 1000,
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
    Bucket: BUCKET, Key: key,
    ...(range && /^bytes=\d+-\d*$/.test(range) ? { Range: range } : {}),
  }));
}

export async function checkNeonStorage() {
  await s3().send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: 'healthcheck/', MaxKeys: 1 }));
}
