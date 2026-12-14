import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBefore } from './days.ts';
import { forecastLoad, loadPerMinute } from './forecast.ts';

const TODAY = '2026-11-13';

const history = Array.from({ length: 120 }, (_, index) => ({
	date: daysBefore(TODAY, 119 - index),
	stress: 60,
}));

test('the usual load per minute is the middle of recent sessions', () => {
	const sessions = [1, 1.2, 1.4, 1.6, 9].map((rate) => ({ durationS: 3600, load: rate * 60 }));
	assert.equal(loadPerMinute(sessions), 1.4);
	assert.equal(loadPerMinute(sessions.slice(0, 3)), null);
});

test('a taper raises form by race day while fitness eases', () => {
	const planned = [3, 6, 9].map((ahead) => ({
		date: daysBefore(TODAY, -ahead),
		durationMin: 30,
		intensity: 'easy' as const,
	}));
	const forecast = forecastLoad(history, planned, 1.2, TODAY, daysBefore(TODAY, -14));
	assert.ok(forecast);
	assert.ok(forecast.then.form > forecast.now.form + 10);
	assert.ok(forecast.then.fitness < forecast.now.fitness);
});

test('the forecast stops where the plan ends, not at a far-off race', () => {
	const planned = [{ date: daysBefore(TODAY, -5), durationMin: 60, intensity: 'moderate' as const }];
	const forecast = forecastLoad(history, planned, 1.2, TODAY, daysBefore(TODAY, -150));
	assert.equal(forecast?.until, daysBefore(TODAY, -5));
	assert.ok((forecast?.then.fitness ?? 0) > 40);
});

test('nothing to forecast without planned sessions before the day', () => {
	assert.equal(forecastLoad(history, [], 1.2, TODAY, daysBefore(TODAY, -14)), null);
});
