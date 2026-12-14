import { debriefAsk } from '../core/coach/prompt.ts';
import { splitReply } from '../core/coach/reply.ts';
import { unwrap, type Db } from './clients.ts';
import { logged, turn } from './coachRun.ts';
import { fail } from './http.ts';

const DEBRIEF_HOURS = 36;
const DEBRIEFS_PER_RUN = 2;
const MIN_SECONDS = 600;

const undebriefed = async (db: Db): Promise<number[]> => {
	const since = new Date(Date.now() - DEBRIEF_HOURS * 3600_000).toISOString();
	const recent = unwrap<{ id: number }[]>(
		await db
			.from('activities')
			.select('id')
			.gte('started_at', since)
			.gte('duration_s', MIN_SECONDS)
			.order('started_at'),
	).map((row) => row.id);
	const done = unwrap<{ activity_id: number }[]>(
		await db.from('session_debriefs').select('activity_id').in('activity_id', recent),
	).map((row) => row.activity_id);
	return recent.filter((id) => !done.includes(id)).slice(0, DEBRIEFS_PER_RUN);
};

const debriefOne = (db: Db, id: number) =>
	logged(db, async () => {
		const result = await turn(db, [{ role: 'user', content: debriefAsk(id) }], true);
		const body = splitReply(result.text).text;
		if (!body) {
			fail(502, 'The coach gave no debrief');
		}
		unwrap(await db.from('session_debriefs').upsert({ activity_id: id, body }));
		return { result, value: id };
	});

export const debrief = async (db: Db) => {
	const done: number[] = [];
	for (const id of await undebriefed(db)) {
		done.push(await debriefOne(db, id));
	}
	return { debriefed: done };
};
