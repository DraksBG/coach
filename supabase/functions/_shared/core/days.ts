const DAY = 24 * 60 * 60 * 1000;

export const daysBefore = (date: string, days: number): string =>
	new Date(Date.parse(`${date}T00:00:00Z`) - days * DAY).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string): number =>
	Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

const pad = (n: number): string => String(n).padStart(2, '0');

export const dateOf = (date: Date): string =>
	`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const dateIn = (zone: string, moment: Date): string =>
	new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(moment);

export const weekStart = (date: string): string =>
	daysBefore(date, (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7);

export const windows = (from: string, to: string, size: number): { from: string; to: string }[] => {
	const start = daysBefore(to, size);
	return start <= from ? [{ from, to }] : [{ from: start, to }, ...windows(from, daysBefore(start, 1), size)];
};

const SPOKEN = new Intl.DateTimeFormat('en-GB', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	timeZone: 'UTC',
});

export const spokenDay = (date: string): string =>
	SPOKEN.format(new Date(`${date}T00:00:00Z`)).replace(',', '');

const WEEKDAY = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' });

export const weekday = (date: string): string => WEEKDAY.format(new Date(`${date}T00:00:00Z`));

export const withWeekday = (date: string): string => `${weekday(date)} ${date}`;
