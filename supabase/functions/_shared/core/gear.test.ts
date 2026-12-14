import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gearKm, wearOf, type GearItem } from './gear.ts';

const shoes: GearItem = {
	sport: 'running',
	startedOn: '2026-09-01',
	startKm: 120,
	limitKm: 700,
	retiredOn: null,
};

const sessions = [
	{ sport: 'running', localDate: '2026-08-30', distanceM: 10000 },
	{ sport: 'running', localDate: '2026-09-02', distanceM: 10400 },
	{ sport: 'trail_running', localDate: '2026-10-02', distanceM: 21000 },
	{ sport: 'cycling', localDate: '2026-10-03', distanceM: 60000 },
	{ sport: 'running', localDate: '2026-11-02', distanceM: null },
];

test('kilometres count same-sport sessions from the first day, on top of the starting figure', () => {
	assert.equal(gearKm(shoes, sessions), 151);
});

test('a retired item stops counting on its last day', () => {
	assert.equal(gearKm({ ...shoes, retiredOn: '2026-09-30' }, sessions), 130);
});

test('wear warns from 85% of the limit and asks for a replacement at the limit', () => {
	assert.equal(wearOf(500, 700), 'fine');
	assert.equal(wearOf(600, 700), 'soon');
	assert.equal(wearOf(700, 700), 'replace');
	assert.equal(wearOf(9000, null), 'fine');
});
