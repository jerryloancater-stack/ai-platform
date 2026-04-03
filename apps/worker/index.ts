import 'dotenv/config';
import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { createClient } from '@supabase/supabase-js';
import { generateImage } from './generator';
import { applyWatermark } from './watermark';
import { uploadToR2 } from './storage';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const WORKER_CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '5', 10);

const connection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface GenerationJobData {
  generationId: string;
  userId: string;
  prompt: string;
  originalPrompt: string;
  style: string;
  quality: string;
  options: {
    aspectRatio?: string;
    steps?: number;
    cfgScale?: number;
  };
}

async function updateGenerationStatus(
  generationId: string,
  status: string,
  imageUrl?: string,
  error?: string
) {
  const update: Record<string, unknown> = { status };
  if (imageUrl) update.image_url = imageUrl;
  if (error) update.error = error;

  const { error: dbError } = await supabase
    .from('generations')
    .update(update)
    .eq('id', generationId);

  if (dbError) {
    console.error(`[Worker] Failed to update generation ${generationId}:`, dbError);
  }
}

async function processGenerationJob(job: Job<GenerationJobData>) {
  const { generationId, userId, prompt, style, quality, options } = job.data;

  console.log(`[Worker] Processing job ${job.id}, generation ${generationId}`);

  // Mark as processing
  await updateGenerationStatus(generationId, 'processing');

  try {
    await job.updateProgress(10);

    // Generate image via Stability AI
    const imageBuffer = await generateImage({
      prompt,
      style,
      quality,
      aspectRatio: options.aspectRatio || '1:1',
      steps: options.steps || 30,
      cfgScale: options.cfgScale || 7,
    });

    await job.updateProgress(60);

    // Check if user is on free plan (apply watermark)
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('plan, status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .single();

    const isPaidUser = !!subscription;
    const watermarkEnabled = process.env.WATERMARK_ENABLED !== 'false';

    let finalBuffer = imageBuffer;
    if (watermarkEnabled && !isPaidUser) {
      finalBuffer = await applyWatermark(imageBuffer, process.env.WATERMARK_TEXT || 'ai-platform.com');
      console.log(`[Worker] Applied watermark for free user ${userId}`);
    }

    await job.updateProgress(80);

    // Upload to Cloudflare R2
    const filename = `generations/${userId}/${generationId}.png`;
    const imageUrl = await uploadToR2(finalBuffer, filename);

    await job.updateProgress(95);

    // Mark as completed
    await updateGenerationStatus(generationId, 'completed', imageUrl);

    await job.updateProgress(100);
    console.log(`[Worker] Completed job ${job.id}, image at ${imageUrl}`);

    return { imageUrl, generationId };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Worker] Job ${job.id} failed:`, errMsg);
    await updateGenerationStatus(generationId, 'failed', undefined, errMsg);
    throw error; // Re-throw for BullMQ retry logic
  }
}

// Create worker
const worker = new Worker<GenerationJobData>('generation', processGenerationJob, {
  connection,
  concurrency: WORKER_CONCURRENCY,
  limiter: {
    max: 10,
    duration: 1000, // Max 10 jobs per second
  },
});

worker.on('completed', (job, result) => {
  console.log(`[Worker] Job ${job.id} completed:`, result);
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed after ${job?.attemptsMade} attempts:`, err.message);
});

worker.on('active', (job) => {
  console.log(`[Worker] Job ${job.id} started (attempt ${job.attemptsMade + 1})`);
});

worker.on('stalled', (jobId) => {
  console.warn(`[Worker] Job ${jobId} stalled`);
});

worker.on('error', (err) => {
  console.error('[Worker] Worker error:', err);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[Worker] Received SIGTERM, shutting down gracefully...');
  await worker.close();
  connection.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Worker] Received SIGINT, shutting down gracefully...');
  await worker.close();
  connection.disconnect();
  process.exit(0);
});

console.log(`[Worker] Started with concurrency ${WORKER_CONCURRENCY}, listening on ${REDIS_URL}`);
