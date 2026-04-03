/**
 * Style template definitions for prompt enhancement.
 * Each style has:
 * - quality modifiers (appended to the prompt)
 * - negative hints (used by the generator)
 * - composition hints
 * - lighting descriptors
 */

export interface StyleTemplate {
  id: string;
  label: string;
  qualityModifiers: string[];
  lightingDescriptors: string[];
  compositionHints: string[];
  technicalTerms: string[];
  negativeHints: string[];
}

export const STYLE_TEMPLATES: Record<string, StyleTemplate> = {
  photorealistic: {
    id: 'photorealistic',
    label: 'Photorealistic',
    qualityModifiers: [
      'hyperrealistic',
      'photorealistic',
      '8k uhd',
      'award-winning photography',
      'ultra-detailed',
      'sharp focus',
      'high resolution',
    ],
    lightingDescriptors: [
      'natural lighting',
      'golden hour light',
      'dappled sunlight',
      'soft ambient light',
      'studio lighting',
    ],
    compositionHints: [
      'bokeh background',
      'shallow depth of field',
      'rule of thirds',
      'cinematic composition',
      'professional photography',
    ],
    technicalTerms: [
      'shot on Canon EOS R5',
      'f/1.8 aperture',
      '85mm lens',
      'RAW photo',
      'HDR',
    ],
    negativeHints: ['painting', 'illustration', 'drawing', 'cartoon', 'anime'],
  },

  anime: {
    id: 'anime',
    label: 'Anime',
    qualityModifiers: [
      'anime style',
      'masterpiece',
      'best quality',
      'ultra-detailed',
      'beautiful',
      'vibrant colors',
    ],
    lightingDescriptors: [
      'soft anime lighting',
      'rim light',
      'glowing particles',
      'volumetric lighting',
    ],
    compositionHints: [
      'dynamic pose',
      'expressive eyes',
      'intricate details',
      'hair flowing in the wind',
    ],
    technicalTerms: [
      'studio ghibli inspired',
      'cel shading',
      '2D animation style',
      'key visual',
    ],
    negativeHints: ['3D', 'photorealistic', 'photo', 'realistic skin', 'ugly'],
  },

  cinematic: {
    id: 'cinematic',
    label: 'Cinematic',
    qualityModifiers: [
      'cinematic',
      'film still',
      '4K',
      'epic',
      'dramatic',
      'stunning',
      'highly detailed',
    ],
    lightingDescriptors: [
      'dramatic lighting',
      'chiaroscuro',
      'lens flare',
      'god rays',
      'moody atmosphere',
      'film noir lighting',
    ],
    compositionHints: [
      'wide angle shot',
      'anamorphic lens',
      'cinematic composition',
      'movie scene',
      'establishing shot',
      'low angle',
    ],
    technicalTerms: [
      'shot on ARRI Alexa',
      'anamorphic',
      'Kodak film grain',
      'color graded',
      'cinematic color palette',
    ],
    negativeHints: ['cartoon', 'anime', 'sketch', 'amateur', 'flat lighting'],
  },

  'digital-art': {
    id: 'digital-art',
    label: 'Digital Art',
    qualityModifiers: [
      'digital art',
      'concept art',
      'artstation',
      'trending on artstation',
      'highly detailed',
      'vibrant',
      'intricate',
    ],
    lightingDescriptors: [
      'dynamic lighting',
      'neon glow',
      'ambient occlusion',
      'subsurface scattering',
    ],
    compositionHints: [
      'fantasy setting',
      'epic scale',
      'detailed environment',
      'character design sheet',
    ],
    technicalTerms: [
      'Unreal Engine 5',
      'octane render',
      '3D render',
      'by Greg Rutkowski',
      'by Artgerm',
    ],
    negativeHints: ['photo', 'realistic', 'blurry', 'low quality'],
  },

  'oil-painting': {
    id: 'oil-painting',
    label: 'Oil Painting',
    qualityModifiers: [
      'oil painting',
      'classical painting',
      'masterpiece',
      'museum quality',
      'rich colors',
      'fine art',
    ],
    lightingDescriptors: [
      'classical lighting',
      'rembrandt lighting',
      'warm tones',
      'chiaroscuro technique',
    ],
    compositionHints: [
      'painterly brushstrokes',
      'texture-rich',
      'classical composition',
      'Renaissance style',
    ],
    technicalTerms: [
      'by Rembrandt',
      'by Van Gogh style',
      'impasto technique',
      'glazing technique',
      'alla prima',
    ],
    negativeHints: ['photo', 'digital art', 'anime', 'cartoon', 'modern'],
  },
};

export function getStyleTemplate(styleId: string): StyleTemplate {
  return STYLE_TEMPLATES[styleId] || STYLE_TEMPLATES['photorealistic'];
}

export function getAllStyles(): StyleTemplate[] {
  return Object.values(STYLE_TEMPLATES);
}
