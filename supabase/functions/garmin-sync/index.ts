import { dateArg, intArg } from '../_shared/core/coach/args.ts';
import { daysBefore } from '../_shared/core/days.ts';
import { admin, authorise, unwrap } from '../_shared/server/clients.ts';
import { garmin } from '../_shared/server/garmin.ts';
import { json, messageOf, serve } from '../_shared/server/http.ts';
import { syncRunna } from '../_shared/server/runna.ts';
import { runSync } from '../_shared/server/sync.ts';

const rangeOf = async (req: Request) => {
	const body: { days?: unknown; until?: unknown } = await req.json().catch(() => ({}));
	const to = dateArg(body.until, 'until', new Date().toISOString().slice(0, 10));
	return { from: daysBefore(to, intArg(body.days, 14, 1, 400)), to };
};

serve('POST', async (req) => {
	await authorise(req);
	const db = admin();
	const { from, to } = await rangeOf(req);
	const run = unwrap<{ id: number }>(await db.from('sync_runs').insert({}).select('id').single());
	const finish = (ok: boolean, message: string | null, counts: object) =>
		db
			.from('sync_runs')
			.update({ finished_at: new Date().toISOString(), ok, message, counts })
			.eq('id', run.id);
	try {
		const synced = await runSync(db, await garmin(), from, to);
		const counts = { ...synced, runna: await syncRunna(db, new Date().toISOString().slice(0, 10)) };
		await finish(true, null, counts);
		return json(counts);
	} catch (error) {
		await finish(false, messageOf(error), {});
		throw error;
	}
});
