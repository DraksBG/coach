import { daysBefore, weekStart } from './days.ts';

export type Phase = 'base' | 'build' | 'peak' | 'taper';

export type BlockWeek = { week: string; phase: Phase };

const TAPER_WEEKS = 2;
const PEAK_WEEKS = 3;
const BUILD_SHARE = 0.4;

export const PHASE_FOCUS: Record<Phase, string> = {
	base: 'easy volume and strength',
	build: 'threshold work and longer long sessions',
	peak: 'race-pace work at full volume',
	taper: 'less volume, a little speed kept',
};

export const blockWeeks = (today: string, raceDay: string): BlockWeek[] => {
	const weeks: string[] = [];
	for (let week = weekStart(today); week <= raceDay; week = daysBefore(week, -7)) {
		weeks.push(week);
	}
	const taperFrom = weeks.length - TAPER_WEEKS;
	const peakFrom = taperFrom - PEAK_WEEKS;
	const buildFrom = peakFrom - Math.round(Math.max(peakFrom, 0) * BUILD_SHARE);
	return weeks.map((week, index) => {
		if (index >= taperFrom) {
			return { week, phase: 'taper' };
		}
		if (index >= peakFrom) {
			return { week, phase: 'peak' };
		}
		return { week, phase: index >= buildFrom ? 'build' : 'base' };
	});
};

export const raceSplits = (
	seconds: number,
	metres: number,
	every: number,
): { metres: number; seconds: number }[] => {
	const marks: number[] = [];
	for (let mark = every; mark < metres; mark += every) {
		marks.push(mark);
	}
	return [...marks, metres].map((mark) => ({ metres: mark, seconds: Math.round((seconds * mark) / metres) }));
};
