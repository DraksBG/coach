import { daysBetween, withWeekday } from './days.ts';

export type Trip = { fromDate: string; toDate: string; shiftH: number; place: string };

export type TripPhase = { trip: Trip; day: number; days: number };

const WEST_DAYS_PER_HOUR = 0.67;
const SMALL_SHIFT_H = 2;

export const adaptDays = (shiftH: number): number =>
	Math.abs(shiftH) <= SMALL_SHIFT_H - 1
		? 0
		: Math.ceil(Math.abs(shiftH) * (shiftH > 0 ? 1 : WEST_DAYS_PER_HOUR));

export const tripPhase = (trips: readonly Trip[], today: string): TripPhase | null => {
	for (const trip of trips) {
		const day = daysBetween(trip.fromDate, today) + 1;
		const days = Math.min(adaptDays(trip.shiftH), daysBetween(trip.fromDate, trip.toDate) + 1);
		if (day >= 1 && day <= days) {
			return { trip, day, days };
		}
	}
	return null;
};

export const tripAdvice = (shiftH: number): string[] => [
	shiftH > 0
		? 'You travelled east: get morning light, and avoid bright light late in the evening.'
		: 'You travelled west: get light in the late afternoon and stay up to the local bedtime.',
	'Keep sessions easy until your sleep settles, and move hard sessions to the end of this window.',
	'Drink more than usual and keep caffeine to the local morning.',
];

export const tripLine = (trip: Trip): string =>
	`${withWeekday(trip.fromDate)} to ${withWeekday(trip.toDate)}${trip.place ? ` in ${trip.place}` : ''}, clocks ${
		trip.shiftH >= 0 ? `${trip.shiftH} h ahead` : `${-trip.shiftH} h behind`
	}, about ${adaptDays(trip.shiftH)} days to adapt`;
