import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast, hueGap } from './contrast.ts';
import { glowOf } from './glow.ts';
import { palettes, type ColorName } from './palette.ts';
import type { Scheme } from './scheme.ts';

const TONES: readonly ColorName[] = ['accent', 'ok', 'warn', 'over'];
const SCHEMES: readonly Scheme[] = ['light', 'dark'];

for (const scheme of SCHEMES) {
	const theme = palettes[scheme];

	test(`${scheme}: the glow takes the hue of the colour it is given`, () => {
		for (const tone of TONES) {
			assert.ok(hueGap(glowOf(scheme, tone), theme[tone]) < 15, tone);
		}
	});

	test(`${scheme}: the glow stays close to the page`, () => {
		for (const tone of TONES) {
			assert.ok(contrast(glowOf(scheme, tone), theme.bg) < 1.25, tone);
		}
	});

	test(`${scheme}: the glow is opaque, so the page fades into it`, () => {
		for (const tone of TONES) {
			assert.match(glowOf(scheme, tone), /^#[0-9A-F]{6}$/, tone);
		}
	});
}
