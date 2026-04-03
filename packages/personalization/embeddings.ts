import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Embeddings module for personalization.
 *
 * Stores and retrieves prompt history embeddings to build
 * a semantic understanding of each user's preferences.
 *
 * This module uses a simplified cosine similarity approach.
 * In production, integrate with OpenAI Embeddings API or similar.
 */

export interface PromptEmbedding {
  userId: string;
  prompt: string;
  style: string;
  embedding: number[];
  createdAt: string;
}

/**
 * Simple TF-IDF-like word frequency vector for semantic similarity.
 * Replace with OpenAI embeddings in production for better accuracy.
 */
export function computeSimpleEmbedding(text: string): number[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  // Use a fixed 64-dimension vocabulary hash space
  const embedding = new Array(64).fill(0);

  for (const word of words) {
    const hash = hashWord(word);
    const idx = Math.abs(hash) % 64;
    embedding[idx] += 1;
  }

  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, v) => sum + v * v, 0));
  if (magnitude > 0) {
    return embedding.map((v) => v / magnitude);
  }

  return embedding;
}

function hashWord(word: string): number {
  let hash = 0;
  for (let i = 0; i < word.length; i++) {
    const char = word.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash;
}

/**
 * Compute cosine similarity between two embedding vectors.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  const dotProduct = a.reduce((sum, ai, i) => sum + ai * (b[i] || 0), 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));

  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Store a prompt embedding after a generation.
 */
export async function storePromptEmbedding(
  supabase: SupabaseClient,
  userId: string,
  prompt: string,
  style: string
): Promise<void> {
  const embedding = computeSimpleEmbedding(`${prompt} ${style}`);

  // Update the history_embedding in user_preferences
  // We store the average of recent embeddings as a profile vector
  const { data: existing } = await supabase
    .from('user_preferences')
    .select('history_embedding')
    .eq('user_id', userId)
    .single();

  let profileEmbedding = embedding;

  if (existing?.history_embedding) {
    const prev: number[] = existing.history_embedding;
    // Exponential moving average: 70% old, 30% new
    profileEmbedding = prev.map((v, i) => v * 0.7 + embedding[i] * 0.3);
    // Renormalize
    const magnitude = Math.sqrt(profileEmbedding.reduce((s, v) => s + v * v, 0));
    if (magnitude > 0) {
      profileEmbedding = profileEmbedding.map((v) => v / magnitude);
    }
  }

  await supabase.from('user_preferences').upsert(
    {
      user_id: userId,
      history_embedding: profileEmbedding,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
}

/**
 * Find similar prompts in a user's history.
 */
export async function findSimilarPrompts(
  supabase: SupabaseClient,
  userId: string,
  queryPrompt: string,
  limit = 5
): Promise<Array<{ prompt: string; style: string; similarity: number; createdAt: string }>> {
  const queryEmbedding = computeSimpleEmbedding(queryPrompt);

  const { data: generations } = await supabase
    .from('generations')
    .select('prompt, enhanced_prompt, style, created_at')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(50);

  if (!generations || generations.length === 0) return [];

  const results = generations
    .map((gen) => {
      const promptEmbedding = computeSimpleEmbedding(`${gen.prompt} ${gen.style}`);
      const similarity = cosineSimilarity(queryEmbedding, promptEmbedding);
      return {
        prompt: gen.prompt,
        style: gen.style,
        similarity,
        createdAt: gen.created_at,
      };
    })
    .filter((r) => r.similarity > 0.3) // Minimum similarity threshold
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);

  return results;
}

/**
 * Get a user's "taste profile" — a summary of their embedding preferences.
 */
export async function getUserTasteProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<number[] | null> {
  const { data } = await supabase
    .from('user_preferences')
    .select('history_embedding')
    .eq('user_id', userId)
    .single();

  return data?.history_embedding || null;
}
