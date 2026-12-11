export const env = {
  region: process.env.AWS_REGION ?? "eu-west-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  bucket: process.env.S3_BUCKET ?? "",
};

export const s3Live = Boolean(env.accessKeyId && env.secretAccessKey && env.bucket);
