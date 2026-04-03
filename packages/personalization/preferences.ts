import { SupabaseClient } from '@supabase/supabase-js';

export interface UserPreferences {
  userId: string;
  styles: string[];
  preferredLighting?: string;
  preferredComposition?: string;
  preferredQualityTerms?: string[];
  characterData: CharacterData | null;
  updatedAt: string;
}

export interface CharacterData {
  name?: string;
  appearance?: string;
  hairColor?: string;
  eyeColor?: string;
  skinTone?: string;
  build?: string;
  clothing?: string;
  personality?: string;
  additionalDetails?: string;
}

export interface StyleScore {
  style: string;
  count: number;
  lastUsed: string;
}

/**
 * Fetch a user's preferences from the database.
 */
export async function getUserPreferences(
  supabase: SupabaseClient,
  userId: string
): Promise<UserPreferences | null> {
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;

  return {
    userId,
    styles: data.styles || [],
    preferredLighting: data.preferred_lighting,
    preferredComposition: data.preferred_composition,
    preferredQualityTerms: data.preferred_quality_terms || [],
    characterData: data.character_data,
    updatedAt: data.updated_at,
  };
}

/**
 * Update or create user preferences.
 */
export async function updateUserPreferences(
  supabase: SupabaseClient,
  userId: string,
  preferences: Partial<Omit<UserPreferences, 'userId' | 'updatedAt'>>
): Promise<boolean> {
  const update: Record<string, unknown> = {
    user_id: userId,
    updated_at: new Date().toISOString(),
  };

  if (preferences.styles !== undefined) update.styles = preferences.styles;
  if (preferences.preferredLighting) update.preferred_lighting = preferences.preferredLighting;
  if (preferences.preferredComposition) update.preferred_composition = preferences.preferredComposition;
  if (preferences.preferredQualityTerms) update.preferred_quality_terms = preferences.preferredQualityTerms;
  if (preferences.characterData) update.character_data = preferences.characterData;

  const { error } = await supabase
    .from('user_preferences')
    .upsert(update, { onConflict: 'user_id' });

  return !error;
}

/**
 * Track a style usage — called after each generation to update preferences.
 */
export async function trackStyleUsage(
  supabase: SupabaseClient,
  userId: string,
  style: string
): Promise<void> {
  const prefs = await getUserPreferences(supabase, userId);
  const currentStyles = prefs?.styles || [];

  // Add the style if it's not already in the top 5
  if (!currentStyles.includes(style)) {
    const updatedStyles = [style, ...currentStyles].slice(0, 5);
    await updateUserPreferences(supabase, userId, { styles: updatedStyles });
  }
}

/**
 * Get the user's most-used style based on generation history.
 */
export async function getMostUsedStyle(
  supabase: SupabaseClient,
  userId: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from('generations')
    .select('style')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error || !data || data.length === 0) return null;

  // Count style occurrences
  const styleCounts = data.reduce<Record<string, number>>((acc, row) => {
    acc[row.style] = (acc[row.style] || 0) + 1;
    return acc;
  }, {});

  // Return the most common style
  return Object.entries(styleCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? null;
}

/**
 * Get style usage breakdown for analytics.
 */
export async function getStyleBreakdown(
  supabase: SupabaseClient,
  userId: string
): Promise<StyleScore[]> {
  const { data, error } = await supabase
    .from('generations')
    .select('style, created_at')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  const styleMap: Record<string, { count: number; lastUsed: string }> = {};

  for (const row of data) {
    if (!styleMap[row.style]) {
      styleMap[row.style] = { count: 0, lastUsed: row.created_at };
    }
    styleMap[row.style].count++;
  }

  return Object.entries(styleMap)
    .map(([style, { count, lastUsed }]) => ({ style, count, lastUsed }))
    .sort((a, b) => b.count - a.count);
}
