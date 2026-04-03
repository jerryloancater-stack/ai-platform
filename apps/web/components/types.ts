export interface GenerationOptions {
  quality: 'standard' | 'hd' | 'custom_character';
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3';
  steps: number;
  cfgScale: number;
}

export interface GenerationResult {
  id: string;
  imageUrl: string;
  prompt: string;
  enhancedPrompt?: string;
  style: string;
  createdAt: string;
}

export interface StylePreset {
  id: string;
  label: string;
  description: string;
  emoji: string;
  gradient: string;
}
