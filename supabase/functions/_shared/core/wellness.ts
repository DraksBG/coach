import { daysBefore } from './days.ts';

export type Vitals = {
	date: string;
	restingHr: number | null;
	hrvMs: number | null;
	sleepRespiration: number | null;
	spo2: number | null;
};

type Sign = {
	key: keyof Omit<Vitals, 'date'>;
	label: string;
	off: (latest: number, usual: number) => boolean;
};

const SIGNS: readonly Sign[] = [
	{ key: 'sleepRespiration', label: 'Breathing rate in sleep is up', off: (now, usual) => now - usual >= 1 },
	{ key: 'restingHr', label: 'Resting heart rate is up', off: (now, usual) => now - usual >= 4 },
	{ key: 'hrvMs', label: 'Overnight HRV is down', off: (now, usual) => now <= usual * 0.8 },
	{ key: 'spo2', label: 'Blood oxygen is down', off: (now, usual) => usual - now >= 2 },
];

const BASELINE_DAYS = 21;
const MIN_BASELINE = 7;
const ALERT_SIGNS = 2;

const usualOf = (days: readonly Vitals[], key: Sign['key']): number | null => {
	const values = days.map((day) => day[key]).filter((value) => value !== null);
	return values.length >= MIN_BASELINE ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
};

export const illnessSigns = (days: readonly Vitals[], today: string): string[] => {
	const latest = days.at(-1);
	if (!latest || latest.date < daysBefore(today, 1)) {
		return [];
	}
	const before = days.slice(-(BASELINE_DAYS + 1), -1);
	const signs = SIGNS.filter((sign) => {
		const now = latest[sign.key];
		const usual = usualOf(before, sign.key);
		return now !== null && usual !== null && sign.off(now, usual);
	}).map((sign) => sign.label);
	return signs.length >= ALERT_SIGNS ? signs : [];
};
