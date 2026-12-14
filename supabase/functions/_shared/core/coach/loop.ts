export type Block = { type: string; [key: string]: unknown };

export type Message = { role: 'user' | 'assistant'; content: string | Block[] };

export type Usage = { input: number; output: number; cacheRead: number; cacheWrite: number };

export type ModelReply = { content: Block[]; stopReason: string; usage: Usage };

export type Model = (messages: readonly Message[], allowTools: boolean) => Promise<ModelReply>;

export type ToolRun = (name: string, input: unknown) => Promise<unknown>;

export type Step = { tool: string; input: unknown; ok: boolean };

export type CoachResult = { text: string; steps: Step[]; usage: Usage; stopReason: string; turns: number };

const add = (a: Usage, b: Usage): Usage => ({
	input: a.input + b.input,
	output: a.output + b.output,
	cacheRead: a.cacheRead + b.cacheRead,
	cacheWrite: a.cacheWrite + b.cacheWrite,
});

const textOf = (content: readonly Block[]): string =>
	content
		.filter((block) => block.type === 'text')
		.map((block) => String(block.text ?? ''))
		.join('')
		.trim();

const call = async (tools: ToolRun, block: Block): Promise<{ result: Block; step: Step }> => {
	const tool = String(block.name);
	const result = { type: 'tool_result', tool_use_id: block.id };
	try {
		const output = await tools(tool, block.input);
		return {
			result: { ...result, content: JSON.stringify(output) },
			step: { tool, input: block.input, ok: true },
		};
	} catch (error) {
		const content = error instanceof Error ? error.message : 'The tool failed';
		return { result: { ...result, content, is_error: true }, step: { tool, input: block.input, ok: false } };
	}
};

export const runCoach = async (
	model: Model,
	tools: ToolRun,
	messages: readonly Message[],
	maxTurns: number,
): Promise<CoachResult> => {
	const thread = [...messages];
	const steps: Step[] = [];
	const said: string[] = [];
	let usage: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
	for (let turn = 1; ; turn += 1) {
		const reply = await model(thread, turn < maxTurns);
		usage = add(usage, reply.usage);
		said.push(textOf(reply.content));
		const calls = reply.content.filter((block) => block.type === 'tool_use');
		if (turn >= maxTurns || reply.stopReason !== 'tool_use' || !calls.length) {
			const text = said.filter(Boolean).join('\n\n');
			return { text, steps, usage, stopReason: reply.stopReason, turns: turn };
		}
		const done = await Promise.all(calls.map((block) => call(tools, block)));
		steps.push(...done.map((item) => item.step));
		thread.push(
			{ role: 'assistant', content: reply.content },
			{ role: 'user', content: done.map((item) => item.result) },
		);
	}
};
