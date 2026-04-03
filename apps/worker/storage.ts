import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'ai-platform-images';
const PUBLIC_URL = process.env.R2_PUBLIC_URL || '';

/**
 * Upload a buffer to Cloudflare R2 and return the public URL.
 */
export async function uploadToR2(buffer: Buffer, key: string): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: 'image/png',
    CacheControl: 'public, max-age=31536000',
    Metadata: {
      'uploaded-at': new Date().toISOString(),
    },
  });

  await r2Client.send(command);

  // Return public URL if configured, otherwise generate signed URL
  if (PUBLIC_URL) {
    return `${PUBLIC_URL}/${key}`;
  }

  const signedUrl = await getSignedUrl(
    r2Client,
    new GetObjectCommand({ Bucket: BUCKET_NAME, Key: key }),
    { expiresIn: 604800 } // 7 days
  );

  return signedUrl;
}

/**
 * Generate a temporary signed URL for a private object.
 */
export async function getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
  const command = new GetObjectCommand({ Bucket: BUCKET_NAME, Key: key });
  return getSignedUrl(r2Client, command, { expiresIn });
}
