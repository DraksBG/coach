import { daysBetween, daysBefore } from './days.ts';

export const MUSCLES = [
	'Quads',
	'Hamstrings',
	'Glutes',
	'Calves',
	'Core',
	'Back',
	'Chest',
	'Shoulders',
	'Arms',
] as const;

export type Muscle = (typeof MUSCLES)[number];

const WORKS: readonly (readonly [RegExp, readonly Muscle[]])[] = [
	[/squat|leg press|lunge|step.?up|split/i, ['Quads', 'Glutes']],
	[/deadlift|rdl|good morning|hip thrust|bridge|swing/i, ['Hamstrings', 'Glutes', 'Back']],
	[/leg curl|nordic/i, ['Hamstrings']],
	[/leg extension/i, ['Quads']],
	[/calf|heel raise/i, ['Calves']],
	[/plank|crunch|sit.?up|dead bug|leg raise|pallof|rollout|twist/i, ['Core']],
	[/pull.?up|chin.?up|row|lat pull|face pull/i, ['Back', 'Arms']],
	[/bench|push.?up|dip|chest|fly/i, ['Chest', 'Arms']],
	[/overhead|shoulder|military|lateral raise|press/i, ['Shoulders', 'Arms']],
	[/curl|tricep|bicep/i, ['Arms']],
];

export const musclesOf = (exercise: string): readonly Muscle[] =>
	WORKS.find(([pattern]) => pattern.test(exercise))?.[1] ?? [];

export type MuscleState = 'rest' | 'ready' | 'due';

export type MuscleLoad = { muscle: Muscle; sets: number; last: string | null; state: MuscleState };

const WEEK = 7;
const REST_DAYS = 2;

const stateOf = (last: string | null, today: string): MuscleState => {
	if (last === null || daysBetween(last, today) > WEEK) {
		return 'due';
	}
	return daysBetween(last, today) < REST_DAYS ? 'rest' : 'ready';
};

export const muscleLoad = (
	sets: readonly { date: string; exercise: string }[],
	today: string,
): MuscleLoad[] =>
	MUSCLES.map((muscle) => {
		const hits = sets.filter((set) => set.date <= today && musclesOf(set.exercise).includes(muscle));
		const last =
			hits
				.map((set) => set.date)
				.sort()
				.at(-1) ?? null;
		return {
			muscle,
			sets: hits.filter((set) => set.date > daysBefore(today, WEEK)).length,
			last,
			state: stateOf(last, today),
		};
	});
