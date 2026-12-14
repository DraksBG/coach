import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainText } from './plain.ts';

test('bold, code marks and headings lose their symbols and keep their words', () => {
	assert.equal(plainText('## Plan\n- **Friday:** easy run at `5:50`'), 'Plan\n- Friday: easy run at 5:50');
});

test('plain sentences, list dashes and a lone asterisk are left alone', () => {
	const text = 'Run 5 x 6 min.\n- warm up\n3 * 2 km';
	assert.equal(plainText(text), text);
});
