import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fuelPlan } from './fuel.ts';

test('a short or easy session needs only water', () => {
	assert.equal(fuelPlan(45, 'hard', 15).carbsPerHour, null);
	assert.equal(fuelPlan(75, 'easy', 15).carbsPerHour, null);
	assert.equal(fuelPlan(45, 'easy', null).lines[0], 'Water is enough for this session.');
});

test('one to two and a half hours takes 30 to 60 g an hour, longer takes up to 90', () => {
	assert.deepEqual(fuelPlan(100, 'easy', 15).carbsPerHour, [30, 60]);
	assert.deepEqual(fuelPlan(70, 'hard', 15).carbsPerHour, [30, 60]);
	assert.deepEqual(fuelPlan(180, 'moderate', 15).carbsPerHour, [60, 90]);
});

test('fluid goes up with the temperature', () => {
	assert.equal(fuelPlan(120, 'easy', 12).fluidMlPerHour, 500);
	assert.equal(fuelPlan(120, 'easy', 24).fluidMlPerHour, 650);
	assert.equal(fuelPlan(120, 'easy', 31).fluidMlPerHour, 800);
	assert.match(fuelPlan(120, 'easy', 31).lines[2] ?? '', /electrolytes/);
});
