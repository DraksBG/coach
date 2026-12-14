import { withWeekday } from '../days.ts';
import { feelLabel } from '../feel.ts';
import { weeksUntil } from '../goal.ts';
import { trainingPaces } from '../paces.ts';
import { byExercise, setLine } from '../strength.ts';
import { OFF_KINDS, offLabel } from '../timeOff.ts';
import { tripLine } from '../travel.ts';
import type { Feeling, Goal, LiftedSet, OffPeriod, Preferences, TripRow } from './store.ts';

const clock = (seconds: number): string => {
	const total = Math.round(seconds);
	const pad = (n: number): string => String(n).padStart(2, '0');
	return `${Math.floor(total / 3600)}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
};

export const goalLine = (goal: Goal, today: string): string =>
	[
		`goal ${goal.id}: "${goal.title}" (${goal.sport}, ${goal.event}, priority ${goal.priority ?? 'A'}) on ${withWeekday(goal.date)}, ${weeksUntil(today, goal.date)} weeks away`,
		goal.target_s ? `target ${clock(goal.target_s)}` : null,
		goal.note || null,
	]
		.filter((part) => part !== null)
		.join(', ');

export const feelingLine = (feeling: Feeling): string =>
	`#${feeling.activity_id} felt ${feelLabel(feeling.feel).toLowerCase()}${feeling.note ? `: ${feeling.note}` : ''}`;

export const liftLines = (sets: readonly LiftedSet[]): string[] =>
	[...new Set(sets.map((set) => set.date))].flatMap((date) =>
		byExercise(
			sets.filter((set) => set.date === date).map((set) => ({ ...set, weightKg: set.weight_kg })),
		).map((group) => `${withWeekday(date)} ${group.exercise.trim()}: ${group.sets.map(setLine).join(', ')}`),
	);

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const minutes = (seconds: number): string =>
	`${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

export const preferenceLine = (preferences: Preferences | null): string =>
	preferences
		? `${preferences.days_per_week} training days a week, the long session on ${WEEKDAYS[preferences.long_day - 1] ?? 'Sunday'}, ${preferences.strength_per_week} strength sessions a week`
		: 'not set';

export const paceLines = (five: number | null, typed: boolean): string[] =>
	five === null
		? []
		: [
				`from a 5 km of ${minutes(five)} (${typed ? 'set by the athlete' : 'from the best runs of the last 12 weeks'})`,
				...trainingPaces(five).map(
					(pace) => `${pace.label} ${minutes(pace.fast)} to ${minutes(pace.slow)} per km, for ${pace.use}`,
				),
			];

export const offLine = (period: OffPeriod): string =>
	`${withWeekday(period.from_date)} to ${withWeekday(period.to_date)} ${offLabel(period.kind)}: ${OFF_KINDS.find((row) => row.key === period.kind)?.means ?? ''}`;

export const tripRowLine = (trip: TripRow): string =>
	tripLine({ fromDate: trip.from_date, toDate: trip.to_date, shiftH: trip.shift_h, place: trip.place });
