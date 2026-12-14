import { predictTime, type BestEffort } from './predict.ts';

export type PaceKey = 'easy' | 'marathon' | 'threshold' | 'interval' | 'repetition';

export type TrainingPace = { key: PaceKey; label: string; use: string; fast: number; slow: number };

const FIVE_KM = 5000;

const perKm = (five: number, metres: number): number =>
	predictTime({ metres: FIVE_KM, seconds: five }, metres) / (metres / 1000);

type Rule = { key: PaceKey; label: string; use: string; metres: number; fast: number; slow: number };

const RULES: readonly Rule[] = [
	{ key: 'easy', label: 'Easy', use: 'easy and long runs', metres: 42195, fast: 1.12, slow: 1.28 },
	{
		key: 'marathon',
		label: 'Marathon',
		use: 'steady long-run blocks',
		metres: 42195,
		fast: 0.99,
		slow: 1.03,
	},
	{
		key: 'threshold',
		label: 'Threshold',
		use: 'tempo runs and long reps',
		metres: 15000,
		fast: 0.99,
		slow: 1.02,
	},
	{
		key: 'interval',
		label: 'Interval',
		use: 'reps of 3 to 5 minutes',
		metres: FIVE_KM,
		fast: 0.98,
		slow: 1.01,
	},
	{ key: 'repetition', label: 'Repetition', use: 'short fast reps', metres: 3000, fast: 0.97, slow: 1 },
];

export const trainingPaces = (fiveKmSeconds: number): TrainingPace[] =>
	RULES.map(({ key, label, use, metres, fast, slow }) => {
		const pace = perKm(fiveKmSeconds, metres);
		return { key, label, use, fast: Math.round(pace * fast), slow: Math.round(pace * slow) };
	});

const RACES: readonly { label: string; metres: number }[] = [
	{ label: '5 km', metres: FIVE_KM },
	{ label: '10 km', metres: 10000 },
	{ label: 'Half marathon', metres: 21097.5 },
	{ label: 'Marathon', metres: 42195 },
];

export const racePredictions = (fiveKmSeconds: number): { label: string; seconds: number }[] =>
	RACES.map(({ label, metres }) => ({
		label,
		seconds: Math.round(predictTime({ metres: FIVE_KM, seconds: fiveKmSeconds }, metres)),
	}));

export const currentFive = (manual: number | null, efforts: readonly BestEffort[]): number | null => {
	if (manual !== null) {
		return manual;
	}
	const times = efforts.map((effort) => predictTime(effort, FIVE_KM));
	return times.length ? Math.round(Math.min(...times)) : null;
};
