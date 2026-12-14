export type Run = { text: string; number: boolean };

export type StatParts = { runs: readonly Run[]; under: string | null };

const PARTS = /(\/\d+|[+−-]?\d[\d.,:]*%?)/u;
const SPACE = /\s/gu;
const TIED = '\u00a0';
const SHORT_UNIT = 4;

const merged = (runs: readonly Run[], run: Run): Run[] => {
	const last = runs.at(-1);
	if (last && !last.number && !run.number) {
		return [...runs.slice(0, -1), { text: last.text + run.text, number: false }];
	}
	return [...runs, run];
};

export const statParts = (value: string): StatParts => {
	const runs = value
		.split(PARTS)
		.map((text, index) => ({
			text: text.replace(SPACE, TIED),
			number: index % 2 === 1 && !text.startsWith('/'),
		}))
		.filter((run) => run.text.length > 0)
		.reduce<Run[]>(merged, []);
	const [first, unit, ...rest] = runs;
	if (!runs.some((run) => run.number)) {
		return { runs: [{ text: value, number: true }], under: null };
	}
	const long = unit && !unit.number && !rest.length && unit.text.trim().length > SHORT_UNIT;
	return long && first
		? { runs: [first], under: unit.text.replace(/\u00a0/gu, ' ').trim() }
		: { runs, under: null };
};
