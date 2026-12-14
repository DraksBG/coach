import { daysBefore, weekStart } from './days.ts';

export const monthOf = (date: string): string => date.slice(0, 7);

export const shiftMonth = (month: string, by: number): string => {
	const [year = 0, index = 1] = month.split('-').map(Number);
	return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
};

export const monthEnd = (month: string): string => daysBefore(`${shiftMonth(month, 1)}-01`, 1);

export const weekOf = (start: string): string[] => Array.from({ length: 7 }, (_, i) => daysBefore(start, -i));

export const monthWeeks = (month: string): string[][] => {
	const last = monthEnd(month);
	const weeks: string[][] = [];
	for (let start = weekStart(`${month}-01`); start <= last; start = daysBefore(start, -7)) {
		weeks.push(weekOf(start));
	}
	return weeks;
};
