export const FEELS = ['Very weak', 'Weak', 'Normal', 'Strong', 'Very strong'] as const;

export const feelLabel = (feel: number): string => FEELS[feel - 1] ?? 'Unknown';
