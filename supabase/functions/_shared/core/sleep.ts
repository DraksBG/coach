export type SleepNight = {
	date: string;
	sleepS: number | null;
	deepS: number | null;
	lightS: number | null;
	remS: number | null;
	awakeS: number | null;
	needMin: number | null;
	nextNeedMin: number | null;
	bedMin: number | null;
	wakeMin: number | null;
};

export type SleepPlan = { needMin: number; bedMin: number; wakeMin: number };

const DAY_MIN = 1440;
const NOON = 720;
const DEFAULT_NEED_MIN = 480;
const FALL_ASLEEP_MIN = 15;
const USUAL_NIGHTS = 14;
const MIN_NIGHTS = 3;

const numbers = (values: readonly (number | null)[]): number[] => values.filter((value) => value !== null);

const median = (values: readonly number[]): number | null => {
	const sorted = [...values].sort((a, b) => a - b);
	const middle = sorted[Math.floor(sorted.length / 2)];
	return middle === undefined ? null : middle;
};

const afterNoon = (minute: number): number => (minute < NOON ? minute + DAY_MIN : minute);

export const clock = (minute: number): string => {
	const inDay = ((Math.round(minute) % DAY_MIN) + DAY_MIN) % DAY_MIN;
	return `${String(Math.floor(inDay / 60)).padStart(2, '0')}:${String(inDay % 60).padStart(2, '0')}`;
};

export const sleepPlan = (nights: readonly SleepNight[]): SleepPlan | null => {
	const recent = nights.slice(-USUAL_NIGHTS);
	const wakes = numbers(recent.map((night) => night.wakeMin));
	const wakeMin = wakes.length >= MIN_NIGHTS ? median(wakes) : null;
	if (wakeMin === null) {
		return null;
	}
	const latest = nights.at(-1);
	const needMin = latest?.nextNeedMin ?? latest?.needMin ?? DEFAULT_NEED_MIN;
	return { needMin, wakeMin, bedMin: (wakeMin - needMin - FALL_ASLEEP_MIN + DAY_MIN) % DAY_MIN };
};

export const bedtimeSpread = (nights: readonly SleepNight[]): number | null => {
	const beds = numbers(nights.slice(-USUAL_NIGHTS).map((night) => night.bedMin)).map(afterNoon);
	if (beds.length < MIN_NIGHTS) {
		return null;
	}
	const mean = beds.reduce((sum, value) => sum + value, 0) / beds.length;
	return Math.round(Math.sqrt(beds.reduce((sum, value) => sum + (value - mean) ** 2, 0) / beds.length));
};

export type Stage = { key: 'deep' | 'light' | 'rem' | 'awake'; label: string; seconds: number };

export const stagesOf = (night: SleepNight): Stage[] =>
	(
		[
			{ key: 'deep', label: 'Deep', seconds: night.deepS ?? 0 },
			{ key: 'light', label: 'Light', seconds: night.lightS ?? 0 },
			{ key: 'rem', label: 'REM', seconds: night.remS ?? 0 },
			{ key: 'awake', label: 'Awake', seconds: night.awakeS ?? 0 },
		] as const
	).filter((stage) => stage.seconds > 0);

export const sleepDebtMin = (night: SleepNight): number | null =>
	night.sleepS === null || night.needMin === null ? null : Math.round(night.needMin - night.sleepS / 60);
