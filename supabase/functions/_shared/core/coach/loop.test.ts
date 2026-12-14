import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCoach, type Message, type ModelReply } from './loop.ts';

const usage = { input: 10, output: 5, cacheRead: 2, cacheWrite: 1 };

const says = (text: string): ModelReply => ({
	content: [{ type: 'text', text }],
	stopReason: 'end_turn',
	usage,
});

const calls = (name: string, input: unknown): ModelReply => ({
	content: [
		{ type: 'thinking', thinking: 'look it up', signature: 'sig' },
		{ type: 'tool_use', id: 'call-1', name, input },
	],
	stopReason: 'tool_use',
	usage,
});

const scripted = (replies: ModelReply[]) => {
	const seen: { messages: Message[]; allowTools: boolean }[] = [];
	const model = async (messages: readonly Message[], allowTools: boolean) => {
		seen.push({ messages: [...messages], allowTools });
		const reply = replies.shift();
		assert.ok(reply, 'the model was called more often than scripted');
		return reply;
	};
	return { model, seen };
};

const ask: Message[] = [{ role: 'user', content: 'How was my week?' }];

const noTools = async () => assert.fail('no tool expected');

test('a direct answer ends the turn without a tool', async () => {
	const { model } = scripted([says('A solid week.')]);
	const result = await runCoach(model, noTools, ask, 4);
	assert.deepEqual(result, { text: 'A solid week.', steps: [], usage, stopReason: 'end_turn', turns: 1 });
});

test('a tool call runs and its result goes back to the model', async () => {
	const { model, seen } = scripted([calls('get_sessions', { sport: 'running' }), says('You ran 38 km.')]);
	const result = await runCoach(model, async () => ({ km: 38 }), ask, 4);
	assert.equal(result.text, 'You ran 38 km.');
	assert.deepEqual(result.steps, [{ tool: 'get_sessions', input: { sport: 'running' }, ok: true }]);
	assert.deepEqual(seen[1]?.messages.at(-1), {
		role: 'user',
		content: [{ type: 'tool_result', tool_use_id: 'call-1', content: '{"km":38}' }],
	});
});

test('the model gets its own thinking and tool call back unchanged', async () => {
	const first = calls('get_sessions', {});
	const { model, seen } = scripted([first, says('Done.')]);
	await runCoach(model, async () => 'ok', ask, 4);
	assert.deepEqual(seen[1]?.messages.at(-2), { role: 'assistant', content: first.content });
});

test('a failing tool reports its error and the turn carries on', async () => {
	const { model, seen } = scripted([calls('get_sessions', {}), says('I could not read that.')]);
	const failing = async () => {
		throw new Error('from must be a date');
	};
	const result = await runCoach(model, failing, ask, 4);
	assert.equal(result.steps[0]?.ok, false);
	assert.deepEqual(seen[1]?.messages.at(-1)?.content, [
		{ type: 'tool_result', tool_use_id: 'call-1', content: 'from must be a date', is_error: true },
	]);
});

test('usage adds up over every model call', async () => {
	const { model } = scripted([calls('get_sessions', {}), says('Done.')]);
	const result = await runCoach(model, async () => 'ok', ask, 4);
	assert.deepEqual(result.usage, { input: 20, output: 10, cacheRead: 4, cacheWrite: 2 });
});

test('the last allowed call has no tools, so the model must answer', async () => {
	const { model, seen } = scripted([calls('get_sessions', {}), says('Here is what I have.')]);
	const result = await runCoach(model, async () => 'ok', ask, 2);
	assert.deepEqual(
		seen.map((call) => call.allowTools),
		[true, false],
	);
	assert.equal(result.turns, 2);
});

test('the conversation passed in is left untouched', async () => {
	const { model } = scripted([calls('get_sessions', {}), says('Done.')]);
	await runCoach(model, async () => 'ok', ask, 4);
	assert.equal(ask.length, 1);
});

test('what the model writes before a tool call stays in the answer', async () => {
	const early: ModelReply = {
		content: [
			{ type: 'text', text: 'HRV was 48 last night.' },
			{ type: 'tool_use', id: 'call-1', name: 'propose', input: {} },
		],
		stopReason: 'tool_use',
		usage,
	};
	const { model } = scripted([early, says('I proposed an easier run.')]);
	const result = await runCoach(model, async () => ({ ok: true }), ask, 4);
	assert.equal(result.text, 'HRV was 48 last night.\n\nI proposed an easier run.');
});
