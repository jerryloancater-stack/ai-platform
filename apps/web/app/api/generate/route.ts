import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { enhancePrompt } from '@ai-platform/prompt-engine';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const generationQueue = new Queue('generation', { connection });

function createSupabaseClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
}

const CREDIT_COSTS: Record<string, number> = {
  standard: 1,
  hd: 2,
  custom_character: 5,
};

// POST /api/generate — Trigger a new generation
export async function POST(req: NextRequest) {
  try {
    const supabase = createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { prompt, style = 'photorealistic', options = {} } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const quality = options.quality || 'standard';
    const creditCost = CREDIT_COSTS[quality] ?? CREDIT_COSTS.standard;

    // Check and deduct credits
    const { data: creditRow, error: creditError } = await supabase
      .from('credits')
      .select('balance')
      .eq('user_id', user.id)
      .single();

    if (creditError || !creditRow) {
      return NextResponse.json({ error: 'Could not fetch credits' }, { status: 500 });
    }

    if (creditRow.balance < creditCost) {
      return NextResponse.json(
        { error: 'Insufficient credits', required: creditCost, available: creditRow.balance },
        { status: 402 }
      );
    }

    // Enhance the prompt
    const enhancedPrompt = await enhancePrompt(prompt, style);

    // Create generation record
    const { data: generation, error: insertError } = await supabase
      .from('generations')
      .insert({
        user_id: user.id,
        prompt: prompt.trim(),
        enhanced_prompt: enhancedPrompt,
        style,
        status: 'queued',
        options,
      })
      .select('id')
      .single();

    if (insertError || !generation) {
      return NextResponse.json({ error: 'Failed to create generation record' }, { status: 500 });
    }

    // Deduct credits atomically
    const { error: deductError } = await supabase.rpc('deduct_credits', {
      p_user_id: user.id,
      p_amount: creditCost,
    });

    if (deductError) {
      // Rollback generation record
      await supabase.from('generations').delete().eq('id', generation.id);
      return NextResponse.json({ error: 'Failed to deduct credits' }, { status: 500 });
    }

    // Enqueue the generation job
    const job = await generationQueue.add(
      'generate-image',
      {
        generationId: generation.id,
        userId: user.id,
        prompt: enhancedPrompt,
        originalPrompt: prompt,
        style,
        quality,
        options,
      },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: false,
        removeOnFail: false,
      }
    );

    return NextResponse.json({
      jobId: job.id,
      generationId: generation.id,
      enhancedPrompt,
      creditCost,
      remainingCredits: creditRow.balance - creditCost,
    });
  } catch (err) {
    console.error('[API /generate POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/generate?jobId=xxx — Poll job status
export async function GET(req: NextRequest) {
  try {
    const supabase = createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');
    const generationId = searchParams.get('generationId');

    if (!jobId && !generationId) {
      // Return user's generation history
      const { data: generations, error } = await supabase
        .from('generations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
      }

      return NextResponse.json({ generations });
    }

    // Poll a specific job
    const query = generationId
      ? supabase.from('generations').select('*').eq('id', generationId).eq('user_id', user.id)
      : supabase.from('generations').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1);

    const { data: generation, error } = await query.single();

    if (error || !generation) {
      return NextResponse.json({ error: 'Generation not found' }, { status: 404 });
    }

    return NextResponse.json({
      status: generation.status,
      imageUrl: generation.image_url,
      enhancedPrompt: generation.enhanced_prompt,
      generationId: generation.id,
    });
  } catch (err) {
    console.error('[API /generate GET]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
