import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceOf, schemeOf } from './scheme.ts';

test('the system appearance follows the device', () => {
	assert.equal(schemeOf('system', 'dark'), 'dark');
	assert.equal(schemeOf('system', 'light'), 'light');
});

test('the system appearance is light when the device does not say', () => {
	assert.equal(schemeOf('system', null), 'light');
	assert.equal(schemeOf('system', undefined), 'light');
});

test('a chosen appearance wins over the device', () => {
	assert.equal(schemeOf('light', 'dark'), 'light');
	assert.equal(schemeOf('dark', 'light'), 'dark');
});

test('a saved choice is read back', () => {
	assert.equal(appearanceOf('dark'), 'dark');
	assert.equal(appearanceOf('light'), 'light');
	assert.equal(appearanceOf('system'), 'system');
});

test('nothing saved or anything unknown means system', () => {
	assert.equal(appearanceOf(null), 'system');
	assert.equal(appearanceOf('sepia'), 'system');
});
