import type {
	AvailableDay,
	CoachStore,
	Feeling,
	Goal,
	LiftedSet,
	Night,
	Note,
	OffPeriod,
	Planned,
	Preferences,
	Proposal,
	Session,
	Split,
	TripRow,
} from '../core/coach/store.ts';
import { unwrap, type Db } from './clients.ts';

const PAGE = 1000;
const SESSION = 'id, local_date, sport, name, duration_s, distance_m, avg_hr, load';
const NIGHT =
	'date, resting_hr, hrv_ms, sleep_s, sleep_score, sleep_respiration, spo2, stress_avg, battery_high, battery_low, deep_s, rem_s, need_min';
const NOTE = 'id, created_on, note';
const GOAL = 'id, sport, event, title, date, target_s, note, priority';
const FEELING = 'activity_id, feel, note';
const LIFT = 'date, exercise, reps, weight_kg';
const PREFERENCES = 'days_per_week, long_day, strength_per_week, race_5k_s';
const OFF = 'from_date, to_date, kind, note';
const SPLITS = 'sport, best_5k_s, best_10k_s, best_half_s, best_marathon_s';

type SplitRow = {
	sport: string;
	best_5k_s: number | null;
	best_10k_s: number | null;
	best_half_s: number | null;
	best_marathon_s: number | null;
};

const DISTANCES: readonly (readonly [keyof Omit<SplitRow, 'sport'>, number])[] = [
	['best_5k_s', 5000],
	['best_10k_s', 10000],
	['best_half_s', 21097.5],
	['best_marathon_s', 42195],
];

const splitsOf = (rows: readonly SplitRow[]): Split[] =>
	rows.flatMap((row) =>
		DISTANCES.flatMap(([column, metres]) => {
			const seconds = row[column];
			return seconds === null ? [] : [{ sport: row.sport, metres, seconds }];
		}),
	);
const PLANNED = 'id, date, sport, title, details, duration_min, intensity, source, change_note';
const PROPOSAL = 'id, action, plan_id, change, summary, reason, status, created_on, batch';

type Zones = { body: { maxHeartRateUsed?: number; lactateThresholdHeartRateUsed?: number }[] } | null;

const sessions = async (db: Db, from: string, to: string, sport = ''): Promise<Session[]> => {
	const all: Session[] = [];
	const like = `%${sport.replace(/[^a-z_]/gi, '')}%`;
	for (let start = 0; ; start += PAGE) {
		const page = unwrap<Session[]>(
			await db
				.from('activities')
				.select(SESSION)
				.gte('local_date', from)
				.lte('local_date', to)
				.ilike('sport', like)
				.order('started_at')
				.order('id')
				.range(start, start + PAGE - 1),
		);
		all.push(...page);
		if (page.length < PAGE) {
			return all;
		}
	}
};

const thresholds = async (db: Db) => {
	const row = unwrap<Zones>(await db.from('garmin_raw').select('body').eq('kind', 'zones').maybeSingle());
	const zone = Array.isArray(row?.body) ? row.body[0] : undefined;
	return zone
		? { maxHr: zone.maxHeartRateUsed ?? null, thresholdHr: zone.lactateThresholdHeartRateUsed ?? null }
		: null;
};

export const dbStore = (db: Db): CoachStore => ({
	sessions: (from, to, sport) => sessions(db, from, to, sport),
	sessionRaw: async (id) =>
		unwrap<{ raw: Record<string, unknown> } | null>(
			await db.from('activities').select('raw').eq('id', id).maybeSingle(),
		)?.raw ?? null,
	nights: async (from, to) =>
		unwrap<Night[]>(
			await db.from('daily_health').select(NIGHT).gte('date', from).lte('date', to).order('date'),
		),
	thresholds: () => thresholds(db),
	preferences: async () =>
		unwrap<Preferences | null>(await db.from('athlete_settings').select(PREFERENCES).maybeSingle()),
	availability: async (from, to) =>
		unwrap<AvailableDay[]>(
			await db.from('availability').select('date, minutes').gte('date', from).lte('date', to).order('date'),
		),
	trips: async (from, to) =>
		unwrap<TripRow[]>(
			await db
				.from('trips')
				.select('from_date, to_date, shift_h, place')
				.gte('to_date', from)
				.lte('from_date', to)
				.order('from_date'),
		),
	timeOff: async (from, to) =>
		unwrap<OffPeriod[]>(
			await db.from('time_off').select(OFF).gte('to_date', from).lte('from_date', to).order('from_date'),
		),
	splits: async (from, to) =>
		splitsOf(
			unwrap<SplitRow[]>(
				await db.from('activity_details').select(SPLITS).gte('local_date', from).lte('local_date', to),
			),
		),
	goals: async () => unwrap<Goal[]>(await db.from('goals').select(GOAL).eq('done', false).order('date')),
	feelings: async (ids) =>
		unwrap<Feeling[]>(
			await db
				.from('session_feedback')
				.select(FEELING)
				.in('activity_id', [...ids]),
		),
	lifts: async (from, to) =>
		unwrap<LiftedSet[]>(
			await db.from('strength_sets').select(LIFT).gte('date', from).lte('date', to).order('date').order('id'),
		),
	notes: async () => unwrap<Note[]>(await db.from('coach_notes').select(NOTE).order('id')),
	addNote: async (note) => unwrap<Note>(await db.from('coach_notes').insert({ note }).select(NOTE).single()),
	removeNote: async (id) =>
		unwrap<unknown[]>(await db.from('coach_notes').delete().eq('id', id).select('id')).length > 0,
	plan: async (from, to) =>
		unwrap<Planned[]>(
			await db
				.from('planned_sessions')
				.select(PLANNED)
				.gte('date', from)
				.lte('date', to)
				.order('date')
				.order('id'),
		),
	planned: async (id) =>
		unwrap<Planned | null>(await db.from('planned_sessions').select(PLANNED).eq('id', id).maybeSingle()),
	addPlanned: async (draft) =>
		unwrap<Planned>(await db.from('planned_sessions').insert(draft).select(PLANNED).single()),
	updatePlanned: async (id, patch) =>
		unwrap<Planned | null>(
			await db
				.from('planned_sessions')
				.update({ ...patch, updated_at: new Date().toISOString() })
				.eq('id', id)
				.select(PLANNED)
				.maybeSingle(),
		),
	removePlanned: async (id) =>
		unwrap<unknown[]>(await db.from('planned_sessions').delete().eq('id', id).select('id')).length > 0,
	proposals: async (since) =>
		unwrap<Proposal[]>(
			await db
				.from('plan_proposals')
				.select(PROPOSAL)
				.or(`status.eq.pending,created_on.gte.${since}`)
				.order('id'),
		),
	proposal: async (id) =>
		unwrap<Proposal | null>(await db.from('plan_proposals').select(PROPOSAL).eq('id', id).maybeSingle()),
	propose: async (draft) =>
		unwrap<Proposal>(await db.from('plan_proposals').insert(draft).select(PROPOSAL).single()),
	markProposal: async (id, from, to) =>
		unwrap<unknown[]>(
			await db
				.from('plan_proposals')
				.update({ status: to, decided_at: to === 'pending' ? null : new Date().toISOString() })
				.eq('id', id)
				.eq('status', from)
				.select('id'),
		).length > 0,
});
