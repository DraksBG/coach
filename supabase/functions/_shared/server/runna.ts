import { daysBefore } from '../core/days.ts';
import { icsEvents } from '../core/ics.ts';
import { runnaSessions, type RunnaSession } from '../core/runna.ts';
import { unwrap, type Db } from './clients.ts';

const AHEAD_DAYS = 56;
const TIMEOUT_MS = 15_000;
const COLUMNS = 'date, sport, title, details, duration_min, intensity, source';

const sameAs = (stored: readonly RunnaSession[], fresh: readonly RunnaSession[]): boolean => {
	const line = (session: RunnaSession) =>
		[
			session.date,
			session.sport,
			session.title,
			session.details,
			session.duration_min,
			session.intensity,
		].join('|');
	return stored.map(line).sort().join('\n') === fresh.map(line).sort().join('\n');
};

const importFeed = async (db: Db, url: string, today: string): Promise<string> => {
	const response = await fetch(url.replace(/^webcal:/i, 'https:'), {
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});
	if (!response.ok) {
		return `the calendar answered ${response.status}`;
	}
	const events = icsEvents(await response.text());
	if (!events.length) {
		return 'the calendar has no sessions';
	}
	const fresh = runnaSessions(events, today, daysBefore(today, -AHEAD_DAYS));
	const stored = unwrap<RunnaSession[]>(
		await db.from('planned_sessions').select(COLUMNS).eq('source', 'runna').gte('date', today),
	);
	if (sameAs(stored, fresh)) {
		return `${fresh.length} sessions, unchanged`;
	}
	unwrap(await db.from('planned_sessions').delete().eq('source', 'runna').gte('date', today));
	if (fresh.length) {
		unwrap(await db.from('planned_sessions').insert(fresh));
	}
	return `${fresh.length} sessions`;
};

export const syncRunna = async (db: Db, today: string): Promise<string> => {
	const url = Deno.env.get('RUNNA_CALENDAR_URL');
	if (!url) {
		return 'not connected';
	}
	try {
		return await importFeed(db, url, today);
	} catch {
		return 'could not read the calendar';
	}
};
