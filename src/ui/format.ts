import { dateOf } from '@core/days';
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
] as const;

const pad = (n: number) => String(n).padStart(2, '0');

const partsOf = (date: string) => {
	const day = new Date(`${date}T00:00:00Z`);
	return {
		weekday: WEEKDAYS[day.getUTCDay()] ?? '',
		month: MONTHS[day.getUTCMonth()] ?? '',
		day: day.getUTCDate(),
	};
};

const TIED = '\u00a0';

const WHOLE_KM = 99.95;

export const km = (metres: number) =>
	`${(metres / 1000).toFixed(metres / 1000 >= WHOLE_KM ? 0 : 1)}${TIED}km`;

export const duration = (seconds: number) => {
	const total = Math.round(seconds);
	const hours = Math.floor(total / 3600);
	const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
	return hours ? `${hours}:${rest}` : rest.replace(/^0/, '');
};

export const signed = (value: number) => {
	const whole = Math.round(value);
	if (whole === 0) {
		return '0';
	}
	return whole > 0 ? `+${whole}` : `−${-whole}`;
};

export const dayLabel = (date: string) => {
	const { weekday, month, day } = partsOf(date);
	return `${weekday.slice(0, 3)} ${day} ${month.slice(0, 3)}`;
};

export const longDay = (date: string) => {
	const { weekday, month, day } = partsOf(date);
	return `${weekday}, ${day} ${month}`;
};

export const clock = (moment: Date) => `${pad(moment.getHours())}:${pad(moment.getMinutes())}`;

export const pace = (secondsPerKm: number) => `${duration(secondsPerKm)} /km`;

export const hours = (seconds: number) => `${(seconds / 3600).toFixed(1)}${TIED}h`;

export const sleepTime = (seconds: number) => {
	const minutes = Math.round(seconds / 60);
	return `${Math.floor(minutes / 60)}h ${pad(minutes % 60)}m`;
};

export const monthLabel = (month: string) => {
	const day = new Date(`${month}-01T00:00:00Z`);
	return `${MONTHS[day.getUTCMonth()] ?? ''} ${day.getUTCFullYear()}`;
};

export const weekdayLetters = (date: string) => partsOf(date).weekday.slice(0, 3);

export const dayNumber = (date: string) => String(partsOf(date).day);

export const fullDate = (date: string) => {
	const { month, day } = partsOf(date);
	return `${day} ${month.slice(0, 3)} ${date.slice(0, 4)}`;
};

export const stamp = (moment: Date, today: string) => {
	const date = dateOf(moment);
	return `${date === today ? 'Today' : dayLabel(date)} ${clock(moment)}`;
};
