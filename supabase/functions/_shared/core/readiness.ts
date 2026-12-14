export type Night = { date: string; restingHr: number | null; hrvMs: number | null; sleepS: number | null };

export type ReadinessKey = 'hrv' | 'restingHr' | 'sleep' | 'form';

export type ReadinessBand = 'ready' | 'steady' | 'recover';

export type Readiness = {
	score: number;
	band: ReadinessBand;
	limiter: ReadinessKey | null;
	parts: { key: ReadinessKey; score: number }[];
};

const BASELINE_NIGHTS = 5;
const LIMITING = 60;

const BANDS: readonly (readonly [number, ReadinessBand])[] = [
	[75, 'ready'],
	[55, 'steady'],
	[0, 'recover'],
];

const clamp = (value: number): number => Math.max(0, Math.min(100, value));

const mean = (values: readonly number[]): number | null =>
	values.length >= BASELINE_NIGHTS ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

const numbers = (values: readonly (number | null)[]): number[] => values.filter((value) => value !== null);

type Rule = {
	key: ReadinessKey;
	weight: number;
	score: (last: Night, before: readonly Night[], form: number) => number | null;
};

const RULES: readonly Rule[] = [
	{
		key: 'hrv',
		weight: 0.35,
		score: (last, before) => {
			const usual = mean(numbers(before.map((night) => night.hrvMs)));
			return last.hrvMs === null || usual === null ? null : clamp(80 + (last.hrvMs / usual - 1) * 200);
		},
	},
	{
		key: 'restingHr',
		weight: 0.25,
		score: (last, before) => {
			const usual = mean(numbers(before.map((night) => night.restingHr)));
			return last.restingHr === null || usual === null ? null : clamp(80 - (last.restingHr - usual) * 8);
		},
	},
	{
		key: 'sleep',
		weight: 0.25,
		score: (last) => (last.sleepS === null ? null : clamp((last.sleepS / 3600 - 4) * 25)),
	},
	{ key: 'form', weight: 0.15, score: (_last, _before, form) => clamp(70 + form * 2) },
];

export const readiness = (nights: readonly Night[], form: number, today: string): Readiness | null => {
	const last = nights.find((night) => night.date === today);
	if (!last || (last.hrvMs === null && last.restingHr === null && last.sleepS === null)) {
		return null;
	}
	const before = nights.filter((night) => night.date < today);
	const scored = RULES.flatMap((rule) => {
		const score = rule.score(last, before, form);
		return score === null ? [] : [{ key: rule.key, weight: rule.weight, score }];
	});
	const weight = scored.reduce((sum, part) => sum + part.weight, 0);
	const score = Math.round(scored.reduce((sum, part) => sum + part.score * part.weight, 0) / weight);
	const lowest = [...scored].sort((a, b) => a.score - b.score)[0];
	return {
		score,
		band: BANDS.find(([floor]) => score >= floor)?.[1] ?? 'recover',
		limiter: lowest && lowest.score < LIMITING ? lowest.key : null,
		parts: scored.map(({ key, score: value }) => ({ key, score: Math.round(value) })),
	};
};
