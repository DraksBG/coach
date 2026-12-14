import type { Scheme } from './scheme';

export const alpha = (hex: string, amount: number) =>
	`${hex}${Math.round(amount * 255)
		.toString(16)
		.padStart(2, '0')}`;

const darkAccent = '#64D2FF';

const dark = {
	bg: '#000000',
	surface: '#1C1C1E',
	raised: '#2C2C2E',
	line: '#38383A',
	ink: '#FFFFFF',
	muted: '#98989F',
	accent: darkAccent,
	onAccent: '#000000',
	accentSoft: alpha(darkAccent, 0.12),
	info: '#0A84FF',
	ok: '#30D158',
	warn: '#FF9F0A',
	over: '#FF6961',
	run: darkAccent,
	ride: '#FF9F0A',
	swim: '#BF5AF2',
	strength: '#30D158',
	glass: alpha('#1C1C1E', 0.72),
	glassBar: alpha('#1C1C1E', 0.88),
	glassPlain: alpha('#1C1C1E', 0.92),
	glassPill: alpha('#FFFFFF', 0.14),
	glassEdge: alpha('#FFFFFF', 0.14),
	glassShade: alpha('#000000', 0.5),
	clear: 'transparent',
};

export type Palette = { readonly [Name in keyof typeof dark]: string };

export type ColorName = keyof Palette;

const lightAccent = '#006D9E';

const light: Palette = {
	bg: '#F2F2F7',
	surface: '#FFFFFF',
	raised: '#E5E5EA',
	line: '#C6C6C8',
	ink: '#000000',
	muted: '#66666A',
	accent: lightAccent,
	onAccent: '#FFFFFF',
	accentSoft: alpha(lightAccent, 0.08),
	info: '#0040DD',
	ok: '#1F7634',
	warn: '#C03200',
	over: '#CF0014',
	run: lightAccent,
	ride: '#C03200',
	swim: '#AF52DE',
	strength: '#1F7634',
	glass: alpha('#FFFFFF', 0.72),
	glassBar: alpha('#FFFFFF', 0.92),
	glassPlain: alpha('#FFFFFF', 0.92),
	glassPill: alpha('#000000', 0.04),
	glassEdge: alpha('#FFFFFF', 0.8),
	glassShade: alpha('#000000', 0.12),
	clear: 'transparent',
};

export const palettes: Record<Scheme, Palette> = { dark, light };

const ZONE_ONE = '#8E8E93';

export const zonesOf = (theme: Palette) => [ZONE_ONE, theme.info, theme.ok, theme.warn, theme.over] as const;
