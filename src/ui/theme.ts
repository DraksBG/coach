import { Platform, useColorScheme } from 'react-native';
import { useAppearance } from './appearance';
import { palettes, zonesOf } from './palette';
import { schemeOf } from './scheme';

export type { ColorName } from './palette';

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { bar: 4, sm: 8, md: 16, card: 26, round: 999 } as const;

export const duration = { fade: 180 } as const;

export const font = {
	tab: 10,
	tiny: 12,
	small: 13,
	body: 16,
	heading: 19,
	number: 20,
	title: 32,
	display: 44,
	hero: 96,
} as const;

const WEB_SANS =
	"-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, sans-serif";

const sans = Platform.select({ web: WEB_SANS, default: 'System' });

const rounded = Platform.select({
	ios: 'ui-rounded',
	web: `ui-rounded, 'SF Pro Rounded', ${WEB_SANS}`,
	default: 'System',
});

export const family = { regular: sans, number: rounded } as const;

export const weight = { regular: '400', semibold: '600', bold: '700' } as const;

export const size = {
	touch: 44,
	send: 48,
	bar: 60,
	ring: 116,
	ringStroke: 12,
	chat: 760,
	icon: 22,
	iconSmall: 19,
	iconStroke: 1.8,
	rule: 3,
	chart: 96,
	swatch: 14,
	dialog: 480,
	page: 1120,
	sidebar: 256,
	wide: 900,
} as const;

export const useScheme = () => schemeOf(useAppearance(), useColorScheme());

export const useTheme = () => palettes[useScheme()];

export const useZones = () => zonesOf(useTheme());
