import { CHART_MARK, chartSpec, type ChartSpec } from './chart.ts';

export const ASK_MARK = '[[ask]]';

const MAX_ASKS = 3;
const MAX_ASK = 80;
const BULLET = /^\s*(?:[-*•–]|\d+[.)])?\s*$/;

type Line = { text: string | null; charts: ChartSpec[]; asks: string[] };

const chartOf = (line: string): ChartSpec[] => {
	try {
		return [chartSpec(JSON.parse(line.slice(CHART_MARK.length)))];
	} catch {
		return [];
	}
};

const readLine = (line: string): Line => {
	if (line.trimStart().startsWith(CHART_MARK)) {
		return { text: null, charts: chartOf(line.trim()), asks: [] };
	}
	if (!line.includes(ASK_MARK)) {
		return { text: line, charts: [], asks: [] };
	}
	const [before = '', ...asks] = line.split(ASK_MARK);
	return { text: BULLET.test(before) ? null : before.trimEnd(), charts: [], asks };
};

export const splitReply = (content: string): { text: string; charts: ChartSpec[]; asks: string[] } => {
	const lines = content.split('\n').map(readLine);
	return {
		text: lines
			.flatMap((line) => (line.text === null ? [] : [line.text]))
			.join('\n')
			.trim(),
		charts: lines.flatMap((line) => line.charts),
		asks: [...new Set(lines.flatMap((line) => line.asks.map((ask) => ask.trim())))]
			.filter((ask) => ask && ask.length <= MAX_ASK)
			.slice(0, MAX_ASKS),
	};
};

export const hasAnswer = (content: string): boolean => splitReply(content).text.length > 0;
