import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hrvRows, restingRows, sleepRows } from './garminHealth.ts';

test('daily summaries give the resting heart rate of each day', () => {
	const daily = { data: [{ calendarDate: '2026-11-11', heartRate: { restingValue: 46, minValue: 44 } }] };
	assert.deepEqual(restingRows(daily)[0]?.resting_hr, 46);
	assert.deepEqual(restingRows(daily)[0]?.date, '2026-11-11');
});

test('a day without a resting heart rate is left out', () => {
	assert.deepEqual(restingRows({ data: [{ calendarDate: '2026-11-11', heartRate: {} }] }), []);
});

test('HRV summaries give the overnight average of each night', () => {
	const hrv = { hrvSummaries: [{ calendarDate: '2026-11-11', lastNightAvg: 72, weeklyAvg: 70 }] };
	assert.deepEqual(hrvRows(hrv), [{ date: '2026-11-11', hrv_ms: 72 }]);
});

test('sleep summaries give the length and score of each night', () => {
	const sleep = [
		{ calendarDate: '2026-11-11', sleepTimeSeconds: 28080, sleepScores: { overall: { value: 89 } } },
	];
	const [night] = sleepRows(sleep);
	assert.deepEqual([night?.date, night?.sleep_s, night?.sleep_score], ['2026-11-11', 28080, 89]);
});

test('a night without a sleep score keeps its length', () => {
	const [night] = sleepRows([{ calendarDate: '2026-11-11', sleepTimeSeconds: 25000 }]);
	assert.deepEqual([night?.sleep_s, night?.sleep_score, night?.deep_s], [25000, null, null]);
});

test('a failed or empty response gives no rows', () => {
	assert.deepEqual([restingRows(null), hrvRows(undefined), sleepRows({})], [[], [], []]);
});

test('daily summaries also give stress, Body Battery, breathing, blood oxygen and steps', () => {
	const daily = {
		data: [
			{
				calendarDate: '2026-11-12',
				heartRate: { restingValue: 45 },
				stress: { avgLevel: 25 },
				bodyBattery: { maxValue: 87, minValue: 32, chargedValue: 56, drainedValue: 51 },
				respiration: { avgValue: 13 },
				pulseOx: { avgValue: 94 },
				movement: { steps: { value: 9104 } },
			},
		],
	};
	assert.deepEqual(restingRows(daily), [
		{
			date: '2026-11-12',
			resting_hr: 45,
			stress_avg: 25,
			battery_high: 87,
			battery_low: 32,
			battery_charged: 56,
			battery_drained: 51,
			respiration: 13,
			spo2: 94,
			steps: 9104,
		},
	]);
});

test('sleep summaries also give stages, need, bed and wake time', () => {
	const [night] = sleepRows([
		{
			calendarDate: '2026-11-13',
			sleepTimeSeconds: 29640,
			deepSleepSeconds: 5820,
			lightSleepSeconds: 17880,
			remSleepSeconds: 5940,
			awakeSleepSeconds: 720,
			sleepNeed: { actual: 450 },
			nextSleepNeed: { actual: 430 },
			sleepStartTimestampLocal: 1794528185000,
			sleepEndTimestampLocal: 1794558545000,
			averageRespirationValue: 12,
			avgSleepStress: 21,
		},
	]);
	assert.deepEqual(
		[night?.deep_s, night?.light_s, night?.rem_s, night?.awake_s, night?.need_min, night?.next_need_min],
		[5820, 17880, 5940, 720, 450, 430],
	);
	assert.deepEqual([night?.bed_min, night?.wake_min], [3, 8 * 60 + 29]);
	assert.deepEqual([night?.sleep_respiration, night?.sleep_stress], [12, 21]);
});
