import { rangeArg } from './args.ts';
import { newest, nightLine } from './format.ts';
import { day, type ToolDef } from './tool.ts';

const MAX_ROWS = 120;

export const getRecovery: ToolDef = {
	name: 'get_recovery',
	description:
		'Resting heart rate, overnight HRV, sleep length and sleep score for each night between two dates, oldest first. Use it to judge a night against the athlete’s own norm. Returns the newest 120 nights of the range.',
	input_schema: {
		type: 'object',
		properties: {
			from: day('First day, default 30 days before the last day'),
			to: day('Last day, default today'),
		},
	},
	run: async ({ store, today }, input) => {
		const { from, to } = rangeArg(input, today, 30);
		const { shown, omitted } = newest(await store.nights(from, to), MAX_ROWS);
		return { from, to, nights: shown.map(nightLine), omitted };
	},
};
