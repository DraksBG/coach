export const PLAN_SPORTS = ['running', 'cycling', 'swimming', 'strength', 'other'] as const;

export const INTENSITIES = ['easy', 'moderate', 'hard'] as const;

export const PLAN_SOURCES = ['coach', 'runna'] as const;

export type PlanSport = (typeof PLAN_SPORTS)[number];

export type Intensity = (typeof INTENSITIES)[number];

export type PlanSource = (typeof PLAN_SOURCES)[number];

export type PlanStatus = 'done' | 'missed' | 'planned';

const FAMILIES: readonly (readonly [string, PlanSport])[] = [
	['run', 'running'],
	['cycl', 'cycling'],
	['bik', 'cycling'],
	['swim', 'swimming'],
	['strength', 'strength'],
];

export const sportFamily = (sport: string): PlanSport =>
	FAMILIES.find(([part]) => sport.includes(part))?.[1] ?? 'other';

export const planStatus = (
	date: string,
	sport: PlanSport,
	recordedThatDay: readonly string[],
	today: string,
): PlanStatus => {
	if (recordedThatDay.some((recorded) => sportFamily(recorded) === sport)) {
		return 'done';
	}
	return date < today ? 'missed' : 'planned';
};
