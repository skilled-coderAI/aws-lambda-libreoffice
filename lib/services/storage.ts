import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { env, s3Live } from "@/lib/env";
import { sampleMetadata } from "@/lib/data";

const memory = new Map<string, { body: Uint8Array; metadata: Record<string, string>; contentType: string }>();

let client: S3Client | null = null;
function s3(): S3Client {
  if (!client) {
    client = new S3Client({
      region: env.region,
      credentials: { accessKeyId: env.accessKeyId, secretAccessKey: env.secretAccessKey },
    });
  }
  return client;
}

export function isSample(): boolean {
  return !s3Live;
}

export async function putFile(key: string, body: Uint8Array, metadata: Record<string, string>, contentType: string): Promise<void> {
  if (!s3Live) {
    memory.set(key, { body, metadata, contentType });
    return;
  }
  await s3().send(new PutObjectCommand({ Bucket: env.bucket, Key: key, Body: body, Metadata: metadata, ContentType: contentType }));
}

export async function getFile(key: string): Promise<{ body: Uint8Array; metadata: Record<string, string> } | null> {
  if (!s3Live) {
    const m = memory.get(key);
    if (m) return { body: m.body, metadata: m.metadata };
    if (key.endsWith(".docx")) return { body: new Uint8Array(1024), metadata: sampleMetadata };
    return null;
  }
  try {
    const res = await s3().send(new GetObjectCommand({ Bucket: env.bucket, Key: key }));
    const bytes = await res.Body?.transformToByteArray();
    if (!bytes) return null;
    return { body: bytes, metadata: res.Metadata ?? {} };
  } catch {
    return null;
  }
}
