import { daysBetween } from './days.ts';

type Tomorrow = { title: string; intensity: string; duration_min: number };

type Race = { title: string; date: string };

const LONG_MIN = 90;
const RACE_DAYS = 2;

export const eveningReason = (
	tomorrow: readonly Tomorrow[],
	races: readonly Race[],
	today: string,
): string | null => {
	const race = races.find((goal) => {
		const ahead = daysBetween(today, goal.date);
		return ahead >= 1 && ahead <= RACE_DAYS;
	});
	if (race) {
		return `${race.title} is ${daysBetween(today, race.date) === 1 ? 'tomorrow' : 'in two days'}`;
	}
	const key = tomorrow.find((session) => session.intensity === 'hard' || session.duration_min >= LONG_MIN);
	return key ? `tomorrow's key session is ${key.title}, ${key.duration_min} min, ${key.intensity}` : null;
};
