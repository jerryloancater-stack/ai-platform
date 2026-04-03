import { getStyleTemplate, StyleTemplate } from './templates';

/**
 * Core prompt enhancement logic.
 *
 * Transforms a simple user input into a rich, optimized generation prompt.
 * Example:
 *   Input:  "a woman in a forest"
 *   Output: "a beautiful woman standing in an enchanted forest, dappled golden light,
 *             bokeh background, cinematic composition, 8k, hyperrealistic, award-winning photography"
 */

// Subject detection patterns for smart enhancement
const SUBJECT_PATTERNS: Array<{ pattern: RegExp; enhancement: string }> = [
  { pattern: /\b(woman|girl|lady|female)\b/i, enhancement: 'beautiful, elegant' },
  { pattern: /\b(man|guy|male|hero)\b/i, enhancement: 'handsome, confident' },
  { pattern: /\b(child|kid|boy|girl)\b/i, enhancement: 'cute, innocent' },
  { pattern: /\b(warrior|knight|soldier)\b/i, enhancement: 'powerful, armored' },
  { pattern: /\b(city|cityscape|urban|street)\b/i, enhancement: 'vibrant, detailed architecture' },
  { pattern: /\b(forest|woods|jungle|nature)\b/i, enhancement: 'enchanted, lush, mystical' },
  { pattern: /\b(ocean|sea|beach|coastal)\b/i, enhancement: 'expansive, serene, crystal-clear water' },
  { pattern: /\b(mountain|peak|summit|cliff)\b/i, enhancement: 'majestic, snow-capped' },
  { pattern: /\b(sunset|sunrise|golden hour|dusk|dawn)\b/i, enhancement: 'warm golden tones, dramatic sky' },
  { pattern: /\b(night|midnight|dark|evening)\b/i, enhancement: 'mysterious, atmospheric, moonlit' },
  { pattern: /\b(dragon|monster|creature|beast)\b/i, enhancement: 'fearsome, detailed scales, epic' },
  { pattern: /\b(space|cosmos|galaxy|planet)\b/i, enhancement: 'cosmic, nebula, stars, sci-fi' },
];

// Temporal/mood enhancers
const MOOD_ENHANCERS: Record<string, string[]> = {
  dramatic: ['cinematic lighting', 'high contrast', 'intense atmosphere'],
  peaceful: ['serene', 'tranquil', 'soft light', 'calming'],
  mysterious: ['foggy', 'ethereal', 'moody atmosphere'],
  epic: ['grand scale', 'epic composition', 'awe-inspiring'],
  romantic: ['soft bokeh', 'warm colors', 'intimate lighting'],
};

export interface EnhancementOptions {
  style: string;
  userId?: string;
  userPreferences?: {
    preferredLighting?: string;
    preferredComposition?: string;
    preferredQualityTerms?: string[];
  };
  mood?: keyof typeof MOOD_ENHANCERS;
}

export interface EnhancedPromptResult {
  enhancedPrompt: string;
  originalPrompt: string;
  style: string;
  appliedEnhancements: string[];
  qualityTags: string[];
}

/**
 * Enhance a user's simple prompt into a detailed, optimized generation prompt.
 */
export function enhancePromptSync(
  rawPrompt: string,
  options: EnhancementOptions
): EnhancedPromptResult {
  const { style, userPreferences, mood } = options;
  const template = getStyleTemplate(style);
  const appliedEnhancements: string[] = [];

  let prompt = rawPrompt.trim();

  // 1. Apply subject-specific enhancements
  const subjectEnhancements: string[] = [];
  for (const { pattern, enhancement } of SUBJECT_PATTERNS) {
    if (pattern.test(prompt)) {
      subjectEnhancements.push(enhancement);
      appliedEnhancements.push(`subject: ${enhancement}`);
    }
  }

  // 2. Pick quality modifiers (top 3)
  const qualityMods = template.qualityModifiers.slice(0, 3);

  // 3. Pick lighting descriptor
  const lighting = userPreferences?.preferredLighting
    || template.lightingDescriptors[Math.floor(Math.random() * template.lightingDescriptors.length)];

  // 4. Pick composition hint
  const composition = userPreferences?.preferredComposition
    || template.compositionHints[Math.floor(Math.random() * template.compositionHints.length)];

  // 5. Pick technical term
  const technicalTerm = template.technicalTerms[Math.floor(Math.random() * template.technicalTerms.length)];

  // 6. Apply mood enhancers
  const moodTerms: string[] = mood ? (MOOD_ENHANCERS[mood] || []) : [];

  // 7. Apply user preference quality terms
  const userQualityTerms = userPreferences?.preferredQualityTerms?.slice(0, 2) || [];

  // Assemble the enhanced prompt
  const parts: string[] = [
    prompt,
    ...subjectEnhancements,
    lighting,
    composition,
    ...qualityMods,
    technicalTerm,
    ...moodTerms,
    ...userQualityTerms,
  ].filter(Boolean);

  const enhancedPrompt = parts.join(', ');

  return {
    enhancedPrompt,
    originalPrompt: rawPrompt,
    style,
    appliedEnhancements,
    qualityTags: qualityMods,
  };
}

/**
 * Async version — can call external LLM for enhanced enhancement in the future.
 */
export async function enhancePrompt(
  rawPrompt: string,
  style: string,
  userPreferences?: EnhancementOptions['userPreferences']
): Promise<string> {
  const result = enhancePromptSync(rawPrompt, { style, userPreferences });
  return result.enhancedPrompt;
}

/**
 * Demo function: show before/after for a prompt.
 */
export function demoEnhancement(prompt: string, style = 'photorealistic'): void {
  const result = enhancePromptSync(prompt, { style });
  console.log('Original:', result.originalPrompt);
  console.log('Enhanced:', result.enhancedPrompt);
  console.log('Applied:', result.appliedEnhancements.join(', '));
}
