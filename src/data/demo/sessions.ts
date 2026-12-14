import { daysBefore } from '@core/days';
import type { SessionDetail } from '@/data/types';

const WEEK: readonly { sport: string; name: string; metres: number | null; minutes: number }[] = [
	{ sport: 'running', name: 'Easy run', metres: 8000, minutes: 46 },
	{ sport: 'strength_training', name: 'Strength', metres: null, minutes: 45 },
	{ sport: 'running', name: 'Threshold intervals', metres: 11000, minutes: 56 },
	{ sport: 'lap_swimming', name: 'Pool swim', metres: 1500, minutes: 34 },
	{ sport: 'cycling', name: 'Zone 2 ride', metres: 42000, minutes: 95 },
	{ sport: 'running', name: 'Long run', metres: 21000, minutes: 118 },
];

const WEEKS = 60;

const sessionOf = (today: string, index: number): SessionDetail => {
	const slot = WEEK[index % WEEK.length] ?? WEEK[0];
	const week = Math.floor(index / WEEK.length);
	const date = daysBefore(today, week * 7 + (index % WEEK.length) + 1);
	const runs = slot?.sport === 'running';
	const wave = 1 + ((week * 7 + index) % 5) / 25;
	const seconds = Math.round((slot?.minutes ?? 40) * 60 * wave);
	const metres = slot?.metres ? Math.round(slot.metres * wave) : null;
	return {
		id: 1000 + index,
		sport: slot?.sport ?? 'running',
		name: slot?.name ?? 'Session',
		startedAt: `${date}T05:40:00Z`,
		localDate: date,
		durationS: seconds,
		distanceM: metres,
		avgHr: runs ? 148 + (index % 9) : 126 + (index % 7),
		load: Math.round(seconds / 38),
		maxHr: 172 + (index % 6),
		elevationM: runs ? 60 + (index % 5) * 25 : null,
		calories: Math.round(seconds / 5),
		cadence: runs ? 166 + (index % 4) : null,
		avgPower: runs ? 285 + (index % 20) : null,
		aerobicEffect: 2.6 + (index % 5) / 4,
		anaerobicEffect: (index % 4) / 3,
		effectLabel: runs ? 'AEROBIC_BASE' : null,
		zone1S: seconds * 0.1,
		zone2S: seconds * 0.5,
		zone3S: seconds * 0.2,
		zone4S: seconds * 0.17,
		zone5S: seconds * 0.03,
		best1kS: runs ? 262 + (index % 11) : null,
		best5kS: runs ? 1385 + (index % 45) : null,
		best10kS: runs && metres && metres >= 10000 ? 2880 + (index % 70) : null,
		bestHalfS: runs && metres && metres >= 21097 ? 6240 + (index % 90) : null,
		bestMarathonS: null,
		strideCm: runs ? 108 + (index % 6) : null,
		groundContactMs: runs ? 248 - (index % 8) : null,
		verticalRatio: runs ? 8.6 - (index % 5) / 10 : null,
		balanceLeft: runs ? 49.4 + (index % 3) / 5 : null,
		normPower: runs ? 296 + (index % 20) : null,
		gapSpeed: runs && metres ? (metres / seconds) * 1.02 : null,
		batteryChange: -8 - (index % 9),
		power1S: runs ? seconds * 0.15 : null,
		power2S: runs ? seconds * 0.45 : null,
		power3S: runs ? seconds * 0.25 : null,
		power4S: runs ? seconds * 0.12 : null,
		power5S: runs ? seconds * 0.03 : null,
		parts: runs
			? [
					{ splitType: 'INTERVAL_WARMUP', noOfSplits: 1, distance: 2000, duration: 720 },
					{ splitType: 'INTERVAL_ACTIVE', noOfSplits: 5, distance: 6500, duration: 1800 },
					{ splitType: 'INTERVAL_RECOVERY', noOfSplits: 4, distance: 1200, duration: 480 },
				]
			: [],
	};
};

export const demoSessions = (today: string): SessionDetail[] =>
	Array.from({ length: WEEKS * WEEK.length }, (_, index) => sessionOf(today, index));
