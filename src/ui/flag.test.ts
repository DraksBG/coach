import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flagStore } from './flag.ts';

test('a setting starts off', () => {
	assert.equal(flagStore().read(), false);
});

test('a change reaches every listener once', () => {
	const store = flagStore();
	let heard = 0;
	store.subscribe(() => (heard += 1));
	store.subscribe(() => (heard += 1));
	store.set(true);
	assert.equal(store.read(), true);
	assert.equal(heard, 2);
});

test('setting the same value again tells no one', () => {
	const store = flagStore();
	let heard = 0;
	store.subscribe(() => (heard += 1));
	store.set(false);
	assert.equal(heard, 0);
});

test('a listener that left hears nothing more', () => {
	const store = flagStore();
	let heard = 0;
	const leave = store.subscribe(() => (heard += 1));
	leave();
	store.set(true);
	assert.equal(heard, 0);
});
