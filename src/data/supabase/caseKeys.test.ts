import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCamel, toSnake } from './caseKeys.ts';

test('toCamel renames snake case columns and keeps the values', () => {
	assert.deepEqual(toCamel({ cost_match: 'X', as_of: '2026-11-01', limits: { p1: 1 } }), {
		costMatch: 'X',
		asOf: '2026-11-01',
		limits: { p1: 1 },
	});
});

test('toSnake renames camel case fields back to columns', () => {
	assert.deepEqual(toSnake({ costMatch: 'X', countPersonal: true, name: 'Car' }), {
		cost_match: 'X',
		count_personal: true,
		name: 'Car',
	});
});
