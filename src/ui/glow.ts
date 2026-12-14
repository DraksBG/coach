import { flatten } from '@/ui/contrast';
import { alpha, palettes, type ColorName } from '@/ui/palette';
import type { Scheme } from '@/ui/scheme';

const GLOW: Record<Scheme, { over: ColorName; amount: number }> = {
	light: { over: 'surface', amount: 0.12 },
	dark: { over: 'bg', amount: 0.15 },
};

export const glowOf = (scheme: Scheme, tone: ColorName) => {
	const theme = palettes[scheme];
	const { over, amount } = GLOW[scheme];
	return flatten(alpha(theme[tone], amount), theme[over]);
};
