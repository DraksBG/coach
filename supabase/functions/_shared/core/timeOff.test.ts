import { test } from 'node:test';
import assert from 'node:assert/strict';
import { offLabel, offOn } from './timeOff.ts';

const periods = [{ from: '2026-12-20', to: '2026-12-27', kind: 'holiday' as const, note: 'Egypt' }];

test('a day inside a period is off, its edges included', () => {
	assert.equal(offOn('2026-12-20', periods)?.note, 'Egypt');
	assert.equal(offOn('2026-12-27', periods)?.kind, 'holiday');
});

test('a day outside every period is not off', () => {
	assert.equal(offOn('2026-12-28', periods), null);
});

test('each kind has a label', () => {
	assert.equal(offLabel('unwell'), 'Not at 100%');
});
