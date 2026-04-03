import axios from 'axios';
import FormData from 'form-data';

const STABILITY_API_HOST = process.env.STABILITY_API_HOST || 'https://api.stability.ai';
const STABILITY_ENGINE_ID = process.env.STABILITY_ENGINE_ID || 'stable-diffusion-xl-1024-v1-0';
const STABILITY_API_KEY = process.env.STABILITY_API_KEY!;

interface GenerateImageParams {
  prompt: string;
  style: string;
  quality: string;
  aspectRatio: string;
  steps: number;
  cfgScale: number;
}

// Negative prompts to improve quality
const NEGATIVE_PROMPT =
  'blurry, low quality, low resolution, pixelated, watermark, text, deformed, distorted, disfigured, bad anatomy, ugly, duplicate, morbid, mutilated, poorly drawn face, poorly drawn hands, missing fingers, extra fingers, extra limbs, malformed limbs, missing arms, missing legs, extra arms, extra legs, fused fingers, too many fingers, long neck, mutation, out of frame, bad proportions';

// Map style to Stability AI style preset
const STYLE_PRESETS: Record<string, string> = {
  photorealistic: 'photographic',
  anime: 'anime',
  cinematic: 'cinematic',
  'digital-art': 'digital-art',
  'oil-painting': 'enhance',
};

// Map aspect ratio to width/height
const ASPECT_RATIO_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '1:1': { width: 1024, height: 1024 },
  '16:9': { width: 1344, height: 768 },
  '9:16': { width: 768, height: 1344 },
  '4:3': { width: 1152, height: 896 },
};

// Quality to step overrides
const QUALITY_STEPS: Record<string, number> = {
  standard: 30,
  hd: 50,
  custom_character: 50,
};

export async function generateImage(params: GenerateImageParams): Promise<Buffer> {
  const { prompt, style, quality, aspectRatio, steps, cfgScale } = params;

  const dimensions = ASPECT_RATIO_DIMENSIONS[aspectRatio] || ASPECT_RATIO_DIMENSIONS['1:1'];
  const stylePreset = STYLE_PRESETS[style] || 'photographic';
  const finalSteps = QUALITY_STEPS[quality] || steps;

  console.log(`[Generator] Generating image: style=${style}, quality=${quality}, dims=${dimensions.width}x${dimensions.height}`);

  try {
    const response = await axios.post(
      `${STABILITY_API_HOST}/v1/generation/${STABILITY_ENGINE_ID}/text-to-image`,
      {
        text_prompts: [
          { text: prompt, weight: 1.0 },
          { text: NEGATIVE_PROMPT, weight: -1.0 },
        ],
        cfg_scale: cfgScale,
        width: dimensions.width,
        height: dimensions.height,
        samples: 1,
        steps: finalSteps,
        style_preset: stylePreset,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${STABILITY_API_KEY}`,
        },
        timeout: parseInt(process.env.JOB_TIMEOUT_MS || '60000', 10),
      }
    );

    const { artifacts } = response.data;

    if (!artifacts || artifacts.length === 0) {
      throw new Error('No artifacts returned from Stability AI');
    }

    const base64Image = artifacts[0].base64;
    const buffer = Buffer.from(base64Image, 'base64');

    console.log(`[Generator] Successfully generated image (${buffer.length} bytes)`);
    return buffer;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;
      console.error(`[Generator] Stability AI error ${status}:`, message);

      if (status === 401) throw new Error('Invalid Stability AI API key');
      if (status === 402) throw new Error('Stability AI credits exhausted');
      if (status === 429) throw new Error('Stability AI rate limit hit, retrying...');
      throw new Error(`Stability AI error: ${message}`);
    }
    throw error;
  }
}
