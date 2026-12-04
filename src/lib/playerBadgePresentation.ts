export const ratingTone = (rating: number, isBestPlayer: boolean) =>
  isBestPlayer ? 'star' : rating >= 7 ? 'high' : 'low';

// A second yellow already represents the dismissal; don't show a second red badge.
export const dismissalBadges = (types: string[]) =>
  types.includes('second_yellow') ? ['second_yellow'] : [...new Set(types)];

export const substitutionDirection = (isOutgoing: boolean) => isOutgoing ? 'out' : 'in';