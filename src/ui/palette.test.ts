import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast, flatten, hueGap } from './contrast.ts';
import { glowOf } from './glow.ts';
import { palettes, zonesOf, type ColorName, type Palette } from './palette.ts';
import type { Scheme } from './scheme.ts';

const TEXT: readonly ColorName[] = ['ink', 'muted', 'accent', 'info', 'ok', 'warn', 'over'];
const ON_CONTROLS: readonly ColorName[] = ['ink', 'muted', 'accent', 'over'];
const SPORTS: readonly ColorName[] = ['run', 'ride', 'swim', 'strength'];
const ON_GLASS: readonly ColorName[] = ['ink', 'muted', 'accent'];
const UNDER_GLASS: readonly ColorName[] = ['bg', 'surface', 'raised'];
const GLOWS: readonly ColorName[] = ['accent', 'info', 'ok', 'warn', 'over'];
const UNDER_BAR: readonly ColorName[] = [
	'bg',
	'surface',
	'raised',
	'accent',
	'onAccent',
	'info',
	'ok',
	'warn',
	'over',
	'run',
	'ride',
	'swim',
	'strength',
];
const SCHEMES: readonly Scheme[] = ['light', 'dark'];
const READ = 4.5;
const MARK = 3;
const APART = 45;

const schemes = Object.entries(palettes);

const below = (theme: Palette, names: readonly ColorName[], under: ColorName, least: number) =>
	names.filter((name) => contrast(theme[name], theme[under]) < least);

const unreadOn = (theme: Palette, names: readonly ColorName[], base: string) =>
	names.filter((name) => contrast(theme[name], base) < READ);

const glassBases = (scheme: Scheme) => [
	...UNDER_GLASS.map((name) => palettes[scheme][name]),
	...GLOWS.map((tone) => glowOf(scheme, tone)),
];

test('both themes have the same colour names', () => {
	assert.deepEqual(Object.keys(palettes.light).sort(), Object.keys(palettes.dark).sort());
});

for (const [scheme, theme] of schemes) {
	test(`${scheme}: text colours read on the page and on cards`, () => {
		assert.deepEqual(below(theme, TEXT, 'bg', READ), []);
		assert.deepEqual(below(theme, TEXT, 'surface', READ), []);
	});

	test(`${scheme}: text on controls and tiles reads`, () => {
		assert.deepEqual(below(theme, ON_CONTROLS, 'raised', READ), []);
	});

	test(`${scheme}: text on the accent reads`, () => {
		assert.ok(contrast(theme.onAccent, theme.accent) >= READ);
	});

	test(`${scheme}: the accent reads on its own soft tint`, () => {
		for (const base of [theme.bg, theme.surface]) {
			assert.ok(contrast(theme.accent, flatten(theme.accentSoft, base)) >= READ, base);
		}
	});

	test(`${scheme}: secondary text reads on the soft accent over a card and over the page`, () => {
		for (const base of [theme.bg, theme.surface]) {
			assert.ok(contrast(theme.muted, flatten(theme.accentSoft, base)) >= READ, base);
		}
	});

	test(`${scheme}: sport colours stand out on cards`, () => {
		assert.deepEqual(below(theme, SPORTS, 'surface', MARK), []);
	});

	test(`${scheme}: every two sport colours are far apart in hue`, () => {
		const close = SPORTS.flatMap((one, index) =>
			SPORTS.slice(index + 1)
				.filter((other) => hueGap(theme[one], theme[other]) < APART)
				.map((other) => `${one} and ${other}`),
		);
		assert.deepEqual(close, []);
	});

	test(`${scheme}: heart rate zones stand out on cards`, () => {
		assert.deepEqual(
			zonesOf(theme).filter((color) => contrast(color, theme.surface) < MARK),
			[],
		);
	});
}

test('light: status colours also read on controls and tiles', () => {
	assert.deepEqual(below(palettes.light, TEXT, 'raised', READ), []);
});

for (const scheme of SCHEMES) {
	const theme = palettes[scheme];

	test(`${scheme}: text reads on the strongest point of every glow`, () => {
		for (const tone of GLOWS) {
			assert.deepEqual(unreadOn(theme, TEXT, glowOf(scheme, tone)), [], tone);
		}
	});

	test(`${scheme}: text on glass reads over the page, cards, tiles and the glow`, () => {
		for (const fill of [theme.glass, theme.glassPlain]) {
			for (const base of glassBases(scheme)) {
				assert.deepEqual(unreadOn(theme, ON_GLASS, flatten(fill, base)), [], `${fill} over ${base}`);
			}
		}
	});

	test(`${scheme}: glass without blur also reads over the accent and over text`, () => {
		for (const base of [theme.accent, theme.ink]) {
			assert.deepEqual(unreadOn(theme, ON_GLASS, flatten(theme.glassPlain, base)), [], base);
		}
	});

	test(`${scheme}: the selected tab reads on its pill over glass`, () => {
		for (const base of glassBases(scheme)) {
			const pill = flatten(theme.glassPill, flatten(theme.glass, base));
			assert.ok(contrast(theme.accent, pill) >= READ, base);
		}
	});

	test(`${scheme}: every tab label reads on the bar over anything that scrolls under it`, () => {
		const bases = [...UNDER_BAR.map((name) => theme[name]), ...GLOWS.map((tone) => glowOf(scheme, tone))];
		for (const fill of [theme.glassBar, theme.glassPlain]) {
			for (const base of bases) {
				const bar = flatten(fill, base);
				assert.ok(contrast(theme.muted, bar) >= READ, `muted on ${fill} over ${base}`);
				assert.ok(contrast(theme.ink, bar) >= READ, `ink on ${fill} over ${base}`);
				assert.ok(
					contrast(theme.accent, flatten(theme.glassPill, bar)) >= READ,
					`accent on ${fill} over ${base}`,
				);
			}
		}
	});
}
