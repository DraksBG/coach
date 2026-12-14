import { refuse } from './args.ts';

export type ChartSpec = {
	title: string;
	unit: string;
	kind: 'line' | 'bar';
	labels: string[];
	series: { name: string; values: number[] }[];
};

export const CHART_MARK = '[[chart]]';

const MAX_POINTS = 60;
const MAX_SERIES = 3;
const MAX_TEXT = 60;

const text = (value: unknown): string => (typeof value === 'string' ? value.trim().slice(0, MAX_TEXT) : '');

const seriesOf = (value: unknown, points: number): ChartSpec['series'][number] => {
	const row = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
	const values = Array.isArray(row.values) ? row.values : [];
	return values.length === points && values.every((item) => typeof item === 'number' && Number.isFinite(item))
		? { name: text(row.name), values: values as number[] }
		: refuse('every series needs one number per label');
};

export const chartSpec = (input: unknown): ChartSpec => {
	const row = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
	const labels = Array.isArray(row.labels) ? row.labels.map(text) : [];
	const series = Array.isArray(row.series) ? row.series : [];
	if (labels.length < 2 || labels.length > MAX_POINTS) {
		return refuse(`a chart needs 2 to ${MAX_POINTS} labels`);
	}
	if (!series.length || series.length > MAX_SERIES) {
		return refuse(`a chart needs 1 to ${MAX_SERIES} series`);
	}
	return {
		title: text(row.title) || 'Chart',
		unit: text(row.unit),
		kind: row.kind === 'bar' ? 'bar' : 'line',
		labels,
		series: series.map((item) => seriesOf(item, labels.length)),
	};
};

export const withCharts = (reply: string, charts: readonly ChartSpec[]): string =>
	[reply, ...charts.map((chart) => `${CHART_MARK}${JSON.stringify(chart)}`)].filter(Boolean).join('\n\n');
