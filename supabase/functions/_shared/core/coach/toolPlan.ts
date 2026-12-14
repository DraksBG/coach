import { daysBefore } from '../days.ts';
import { dateArg } from './args.ts';
import { newest, plannedLine } from './format.ts';
import { day, type ToolDef } from './tool.ts';

const MAX_ROWS = 120;

export const getPlan: ToolDef = {
	name: 'get_plan',
	description:
		'The planned sessions between two dates, in date order, each with its plan id. Past dates show what was planned then.',
	input_schema: {
		type: 'object',
		properties: {
			from: day('First day, default today'),
			to: day('Last day, default 14 days after the first'),
		},
	},
	run: async ({ store, today }, input) => {
		const from = dateArg(input.from, 'from', today);
		const to = dateArg(input.to, 'to', daysBefore(from, -14));
		const { shown, omitted } = newest(await store.plan(from, to), MAX_ROWS);
		return { from, to, plan: shown.map(plannedLine), omitted };
	},
};
