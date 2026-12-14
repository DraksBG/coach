import { withWeekday } from '../days.ts';
import { weeklyVolume, type Total } from '../volume.ts';
import { whole } from './format.ts';
import type { Session } from './store.ts';

const line = (key: string, total: Total): string =>
	`${key}: sessions ${total.sessions}, ${(total.seconds / 3600).toFixed(1)} h, ${(total.metres / 1000).toFixed(1)} km, load ${whole(total.load)}`;

export const weeklyTotals = (sessions: readonly Session[]): string[] =>
	weeklyVolume(
		sessions.map((session) => ({
			date: session.local_date,
			sport: session.sport,
			seconds: session.duration_s,
			metres: session.distance_m ?? 0,
			load: session.load ?? 0,
		})),
	).flatMap(({ week, sports }) =>
		Object.entries(sports)
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([sport, total]) => line(`${withWeekday(week)} ${sport}`, total)),
	);
