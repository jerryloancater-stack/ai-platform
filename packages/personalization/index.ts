export {
  getUserPreferences,
  updateUserPreferences,
  trackStyleUsage,
  getMostUsedStyle,
  getStyleBreakdown,
} from './preferences';

export type { UserPreferences, CharacterData, StyleScore } from './preferences';

export {
  computeSimpleEmbedding,
  cosineSimilarity,
  storePromptEmbedding,
  findSimilarPrompts,
  getUserTasteProfile,
} from './embeddings';

export type { PromptEmbedding } from './embeddings';
