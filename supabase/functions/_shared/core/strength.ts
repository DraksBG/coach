import { oneRepMax } from './insight.ts';

export type LoggedSet = { date: string; exercise: string; reps: number; weightKg: number };

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

export const setLine = (set: { reps: number; weightKg: number }): string =>
	set.weightKg > 0 ? `${set.reps} × ${set.weightKg} kg` : `${set.reps} reps`;

export const exerciseNames = (sets: readonly LoggedSet[]): string[] =>
	[...sets]
		.sort((a, b) => b.date.localeCompare(a.date))
		.reduce<string[]>(
			(names, set) => (names.some((name) => same(name, set.exercise)) ? names : [...names, set.exercise]),
			[],
		);

export const lastSession = <S extends LoggedSet>(
	sets: readonly S[],
	exercise: string,
	before: string,
): S[] => {
	const earlier = sets.filter((set) => same(set.exercise, exercise) && set.date < before);
	const latest = earlier.reduce((date, set) => (set.date > date ? set.date : date), '');
	return earlier.filter((set) => set.date === latest);
};

export const byExercise = <S extends LoggedSet>(sets: readonly S[]): { exercise: string; sets: S[] }[] =>
	exerciseNames(sets).map((exercise) => ({
		exercise,
		sets: sets.filter((set) => same(set.exercise, exercise)),
	}));

export type Progress = { exercise: string; points: { date: string; value: number }[] };

export const progress = (sets: readonly LoggedSet[]): Progress[] =>
	byExercise(sets.filter((set) => set.weightKg > 0)).map(({ exercise, sets: lifted }) => ({
		exercise,
		points: [...new Set(lifted.map((set) => set.date))].sort().map((date) => ({
			date,
			value: Math.max(
				...lifted.filter((set) => set.date === date).map((set) => oneRepMax(set.weightKg, set.reps)),
			),
		})),
	}));
