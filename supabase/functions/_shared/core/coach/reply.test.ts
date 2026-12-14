import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartSpec, withCharts } from './chart.ts';
import { hasAnswer, splitReply } from './reply.ts';

const input = {
	title: 'Weekly running',
	unit: 'km',
	kind: 'bar',
	labels: ['20 Oct', '27 Oct', '3 Nov'],
	series: [{ name: 'Running', values: [38, 41, 36.5] }],
};

test('charts travel under the reply and come back out intact', () => {
	const content = withCharts('Here is your running.', [chartSpec(input)]);
	assert.deepEqual(splitReply(content), { text: 'Here is your running.', charts: [input], asks: [] });
});

test('a reply without charts and a broken chart line are both left as text or dropped', () => {
	assert.deepEqual(splitReply('Just words.'), { text: 'Just words.', charts: [], asks: [] });
	assert.deepEqual(splitReply('Words.\n\n[[chart]]{not json'), { text: 'Words.', charts: [], asks: [] });
});

test('follow-up questions travel as their own lines and come out as chips, at most three', () => {
	const content =
		'Sleep is the lever.\n\n[[ask]]How do I sleep better?\n[[ask]]Should I run today?\n[[ask]]Third?\n[[ask]]Fourth?';
	const reply = splitReply(content);
	assert.equal(reply.text, 'Sleep is the lever.');
	assert.deepEqual(reply.asks, ['How do I sleep better?', 'Should I run today?', 'Third?']);
});

test('a question marker after a bullet or an indent still becomes a question', () => {
	assert.deepEqual(splitReply('Rest today.\n\n- [[ask]]One?\n  [[ask]]Two?\n* [[ask]]Three?'), {
		text: 'Rest today.',
		charts: [],
		asks: ['One?', 'Two?', 'Three?'],
	});
});

test('several question markers on one line become several questions', () => {
	assert.deepEqual(splitReply('Rest.\n[[ask]]One? [[ask]]Two?').asks, ['One?', 'Two?']);
});

test('a question marker after a sentence keeps the sentence as text', () => {
	assert.deepEqual(splitReply('Rest today. [[ask]]Should I run tomorrow?'), {
		text: 'Rest today.',
		charts: [],
		asks: ['Should I run tomorrow?'],
	});
});

test('no question marker is ever left in the text', () => {
	const reply = splitReply('Rest today. [[ask]]\n[[ask]]\nSleep well.[[ask]] [[ask]]Why?');
	assert.equal(reply.text, 'Rest today.\nSleep well.');
	assert.deepEqual(reply.asks, ['Why?']);
});

test('a question over 80 characters is dropped, not cut', () => {
	const longest = `${'a'.repeat(79)}?`;
	const reply = splitReply(`Rest.\n[[ask]]${longest}\n[[ask]]${longest}a`);
	assert.deepEqual(reply.asks, [longest]);
});

test('a question asked twice shows once', () => {
	assert.deepEqual(splitReply('Rest.\n[[ask]]Why?\n[[ask]] Why?\n[[ask]]How?').asks, ['Why?', 'How?']);
});

test('a reply made only of questions or charts has no answer', () => {
	assert.equal(hasAnswer('[[ask]]One?\n- [[ask]]Two?'), false);
	assert.equal(hasAnswer(withCharts('', [chartSpec(input)])), false);
	assert.equal(hasAnswer('Rest today.\n[[ask]]One?'), true);
});
