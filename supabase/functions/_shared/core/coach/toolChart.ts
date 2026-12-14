import { chartSpec } from './chart.ts';
import type { ToolDef } from './tool.ts';

export const showChart: ToolDef = {
	name: 'show_chart',
	description:
		'Draw a chart under your reply. Use it when the athlete asks to see, show, plot or compare numbers over time, with values you looked up first. One call per chart, at most 60 points and 3 series.',
	input_schema: {
		type: 'object',
		properties: {
			title: { type: 'string', description: 'Short title, such as Weekly running distance' },
			unit: { type: 'string', description: 'Unit of the values, such as km, ms, bpm or h' },
			kind: {
				type: 'string',
				enum: ['line', 'bar'],
				description: 'bar for totals per period, line for a trend',
			},
			labels: { type: 'array', items: { type: 'string' }, description: 'One label per point, such as 3 Nov' },
			series: {
				type: 'array',
				description: 'Each series has a name and one number per label',
				items: {
					type: 'object',
					properties: { name: { type: 'string' }, values: { type: 'array', items: { type: 'number' } } },
					required: ['name', 'values'],
				},
			},
		},
		required: ['title', 'labels', 'series'],
	},
	run: async (_context, input) => {
		const chart = chartSpec(input);
		return { shown: `${chart.kind} chart "${chart.title}" with ${chart.labels.length} points` };
	},
};
