import { daysBetween, weekStart, withWeekday } from '../days.ts';
import { rangeArg } from './args.ts';
import { loadSeries } from './athlete.ts';
import { whole } from './format.ts';
import { day, type ToolDef } from './tool.ts';
import { weeklyTotals } from './weekly.ts';

const MAX_DAYS = 400;
const DAILY_UP_TO = 45;

const bounded = (input: Record<string, unknown>, today: string, defaultDays: number) => {
	const range = rangeArg(input, today, defaultDays);
	if (daysBetween(range.from, range.to) > MAX_DAYS) {
		throw new Error('Ask for at most 400 days at a time');
	}
	return range;
};

const thin = <T>(days: readonly T[]): T[] =>
	days.length <= DAILY_UP_TO ? [...days] : days.filter((_, index) => (days.length - 1 - index) % 7 === 0);

export const getTrainingLoad: ToolDef = {
	name: 'get_training_load',
	description:
		'Fitness (42-day load), fatigue (7-day load) and form (fitness minus fatigue at the start of the day) between two dates. Daily points up to 45 days, weekly points beyond. At most 400 days per call.',
	input_schema: {
		type: 'object',
		properties: {
			from: day('First day, default 90 days before the last day'),
			to: day('Last day, default today'),
		},
	},
	run: async ({ store, today }, input) => {
		const { from, to } = bounded(input, today, 90);
		const days = thin(await loadSeries(store, from, to)).map(
			(point) =>
				`${withWeekday(point.date)} fitness ${whole(point.fitness)}, fatigue ${whole(point.fatigue)}, form ${whole(point.form)}`,
		);
		return { from, to, days };
	},
};

export const getWeeklyTotals: ToolDef = {
	name: 'get_weekly_totals',
	description:
		'Totals per week (weeks start on Monday) and kind of sport between two dates: number of sessions, hours, kilometres and load. Use it for volume questions and trends. At most 400 days per call.',
	input_schema: {
		type: 'object',
		properties: {
			from: day('A day in the first week, default 8 weeks back'),
			to: day('Last day, default today'),
		},
	},
	run: async ({ store, today }, input) => {
		const { from, to } = bounded(input, today, 55);
		const start = weekStart(from);
		return { from: start, to, weeks: weeklyTotals(await store.sessions(start, to)) };
	},
};
