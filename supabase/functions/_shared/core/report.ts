import { sportFamily, type PlanSport } from './plan.ts';

type Session = {
	sport: string;
	localDate: string;
	durationS: number;
	distanceM: number | null;
	load: number | null;
};

type Night = { date: string; sleepS: number | null; hrvMs: number | null };

export type Report = {
	sessions: number;
	hours: number;
	load: number;
	km: { sport: PlanSport; km: number }[];
	longest: { sport: PlanSport; km: number; date: string } | null;
	activeDays: number;
	sleepHours: number | null;
	hrvMs: number | null;
};

const SPORTS: readonly PlanSport[] = ['running', 'cycling', 'swimming'];

const average = (values: readonly number[]): number | null =>
	values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

const round1 = (value: number): number => Math.round(value * 10) / 10;

export const report = (
	all: readonly Session[],
	nights: readonly Night[],
	from: string,
	to: string,
): Report => {
	const sessions = all.filter((session) => session.localDate >= from && session.localDate <= to);
	const slept = nights.filter((night) => night.date >= from && night.date <= to);
	const far = [...sessions].sort((a, b) => (b.distanceM ?? 0) - (a.distanceM ?? 0))[0];
	const sleep = average(slept.flatMap((night) => (night.sleepS === null ? [] : [night.sleepS / 3600])));
	const hrv = average(slept.flatMap((night) => (night.hrvMs === null ? [] : [night.hrvMs])));
	return {
		sessions: sessions.length,
		hours: round1(sessions.reduce((sum, session) => sum + session.durationS, 0) / 3600),
		load: Math.round(sessions.reduce((sum, session) => sum + (session.load ?? 0), 0)),
		km: SPORTS.map((sport) => ({
			sport,
			km: round1(
				sessions
					.filter((session) => sportFamily(session.sport) === sport)
					.reduce((sum, session) => sum + (session.distanceM ?? 0), 0) / 1000,
			),
		})).filter((row) => row.km > 0),
		longest: far?.distanceM
			? { sport: sportFamily(far.sport), km: round1(far.distanceM / 1000), date: far.localDate }
			: null,
		activeDays: new Set(sessions.map((session) => session.localDate)).size,
		sleepHours: sleep === null ? null : round1(sleep),
		hrvMs: hrv === null ? null : Math.round(hrv),
	};
};

const NAMES: Record<PlanSport, string> = {
	running: 'running',
	cycling: 'riding',
	swimming: 'swimming',
	strength: 'strength',
	other: 'other',
};

export const reportText = (title: string, data: Report): string =>
	[
		title,
		`${data.sessions} sessions on ${data.activeDays} days, ${data.hours} hours`,
		...data.km.map((row) => `${row.km} km ${NAMES[row.sport]}`),
		data.longest ? `Longest: ${data.longest.km} km ${NAMES[data.longest.sport]} on ${data.longest.date}` : '',
		data.sleepHours === null ? '' : `Average sleep ${data.sleepHours} h`,
		data.hrvMs === null ? '' : `Average HRV ${data.hrvMs} ms`,
	]
		.filter(Boolean)
		.join('\n');
