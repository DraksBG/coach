import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planStatus, sportFamily } from './plan.ts';

test('a treadmill run counts as running', () => {
	assert.equal(sportFamily('treadmill_running'), 'running');
});

test('a pool swim counts as swimming', () => {
	assert.equal(sportFamily('lap_swimming'), 'swimming');
});

test('an unknown sport counts as other', () => {
	assert.equal(sportFamily('stair_climbing'), 'other');
});

test('a planned session with a matching recording that day is done', () => {
	assert.equal(planStatus('2026-11-10', 'running', ['indoor_running'], '2026-11-12'), 'done');
});

test('a past session without a matching recording is missed', () => {
	assert.equal(planStatus('2026-11-10', 'running', ['lap_swimming'], '2026-11-12'), 'missed');
});

test('a session today or later is still planned', () => {
	assert.equal(planStatus('2026-11-12', 'running', [], '2026-11-12'), 'planned');
});
