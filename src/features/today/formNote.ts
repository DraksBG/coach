import type { DayLoad } from '@core/load';

const TREND_DAYS = 28;
const TREND_STEP = 0.05;

const FORM: readonly { above: number; text: string }[] = [
	{ above: 5, text: 'you are fresh enough for quality work' },
	{ above: -10, text: 'load and recovery are in balance' },
	{ above: -25, text: 'you are carrying fatigue, so keep hard days apart' },
	{ above: -Infinity, text: 'fatigue is high, so easy days come first' },
];

const trendOf = (now: number, before: number) => {
	if (now > before * (1 + TREND_STEP)) {
		return 'Fitness is climbing';
	}
	return now < before * (1 - TREND_STEP) ? 'Fitness is slipping' : 'Fitness is holding';
};

export const formNote = (days: readonly DayLoad[]): string => {
	const last = days.at(-1);
	const before = days.at(-1 - TREND_DAYS) ?? days[0];
	if (!last || !before) {
		return '';
	}
	const form = FORM.find((row) => last.form > row.above)?.text ?? '';
	return `${trendOf(last.fitness, before.fitness)} and ${form}.`;
};
