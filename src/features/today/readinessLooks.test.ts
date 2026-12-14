import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Readiness } from '@core/readiness';
import { BAND_LOOK, glowTone } from './readinessLooks.ts';

const reading = (band: Readiness['band']): Readiness => ({ score: 70, band, limiter: null, parts: [] });

test('the glow behind Today takes the colour of the readiness band', () => {
	for (const band of ['ready', 'steady', 'recover'] as const) {
		assert.equal(glowTone(reading(band)), BAND_LOOK[band].tone, band);
	}
});

test('without a reading the glow behind Today is the accent', () => {
	assert.equal(glowTone(null), 'accent');
});
