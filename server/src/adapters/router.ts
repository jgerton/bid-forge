import type { BidRequest } from '../types.js';

export type ModelTier = 'haiku' | 'sonnet';

/**
 * Classifies bid complexity based on request parameters.
 * Returns the recommended model tier.
 *
 * Simple bids (Haiku):
 *   - small projects (< 500 sqft)
 *   - single room
 *   - no special requirements
 *
 * Complex bids (Sonnet):
 *   - larger projects
 *   - multiple rooms
 *   - special requirements or detailed notes
 */
export function routeRequest(request: BidRequest): ModelTier {
  // Calculate complexity score
  let complexityScore = 0;

  // Size factor
  if (request.square_footage >= 500) complexityScore += 2;
  else if (request.square_footage >= 300) complexityScore += 1;

  // Multi-room factor
  if (request.room_count >= 2) complexityScore += 2;
  if (request.room_count >= 3) complexityScore += 1;

  // Special requirements factor
  if (request.special_requirements && request.special_requirements.length > 0) {
    complexityScore += 2;
  }

  // Detailed notes factor
  if (request.notes && request.notes.length > 100) {
    complexityScore += 1;
  }

  // Project type complexity
  const complexProjectTypes = ['addition', 'renovation', 'remodel', 'custom', 'structural'];
  const projectTypeLower = request.project_type.toLowerCase();
  if (complexProjectTypes.some((t) => projectTypeLower.includes(t))) {
    complexityScore += 1;
  }

  // Route based on score
  // Score 0-2: Haiku (fast + cheap)
  // Score 3+: Sonnet (more accurate)
  return complexityScore <= 2 ? 'haiku' : 'sonnet';
}

/**
 * Maps model tier to actual model ID
 */
export function getModelForTier(tier: ModelTier): string {
  switch (tier) {
    case 'haiku':
      return 'claude-haiku-4-5-20251001';
    case 'sonnet':
      return 'claude-sonnet-4-5-20250929';
  }
}

/**
 * Maps OpenAI tier equivalents
 */
export function getOpenAIModelForTier(tier: ModelTier): string {
  switch (tier) {
    case 'haiku':
      return 'gpt-4o-mini';
    case 'sonnet':
      return 'gpt-4o';
  }
}
