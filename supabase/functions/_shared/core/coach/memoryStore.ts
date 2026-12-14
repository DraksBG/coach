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
	Thresholds,
	TripRow,
} from './store.ts';

export type Athlete = {
	sessions: readonly (Session & { raw?: Record<string, unknown> })[];
	nights: readonly Night[];
	thresholds: Thresholds;
	notes: readonly Note[];
	plan: readonly Planned[];
	proposals: readonly Proposal[];
	goals?: readonly Goal[];
	feelings?: readonly Feeling[];
	lifts?: readonly LiftedSet[];
	preferences?: Preferences;
	timeOff?: readonly OffPeriod[];
	availability?: readonly AvailableDay[];
	trips?: readonly TripRow[];
	splits?: readonly Split[];
};

const nextId = (rows: readonly { id: number }[]): number => Math.max(0, ...rows.map((row) => row.id)) + 1;

export const memoryStore = (athlete: Athlete, today: string): CoachStore => {
	let notes = [...athlete.notes];
	let plan = [...athlete.plan];
	let proposals = [...athlete.proposals];
	return {
		sessions: async (from, to, sport = '') =>
			athlete.sessions.filter((s) => s.local_date >= from && s.local_date <= to && s.sport.includes(sport)),
		sessionRaw: async (id) => athlete.sessions.find((s) => s.id === id)?.raw ?? null,
		nights: async (from, to) => athlete.nights.filter((night) => night.date >= from && night.date <= to),
		thresholds: async () => athlete.thresholds,
		goals: async () => [...(athlete.goals ?? [])],
		preferences: async () => athlete.preferences ?? null,
		timeOff: async (from, to) =>
			(athlete.timeOff ?? []).filter((period) => period.to_date >= from && period.from_date <= to),
		availability: async (from, to) =>
			(athlete.availability ?? []).filter((day) => day.date >= from && day.date <= to),
		trips: async (from, to) =>
			(athlete.trips ?? []).filter((trip) => trip.to_date >= from && trip.from_date <= to),
		splits: async () => [...(athlete.splits ?? [])],
		feelings: async (ids) => (athlete.feelings ?? []).filter((feeling) => ids.includes(feeling.activity_id)),
		lifts: async (from, to) => (athlete.lifts ?? []).filter((set) => set.date >= from && set.date <= to),
		notes: async () => notes,
		addNote: async (note) => {
			const row = { id: nextId(notes), created_on: today, note };
			notes = [...notes, row];
			return row;
		},
		removeNote: async (id) => {
			const kept = notes.filter((note) => note.id !== id);
			const removed = kept.length < notes.length;
			notes = kept;
			return removed;
		},
		plan: async (from, to) =>
			plan
				.filter((p) => p.date >= from && p.date <= to)
				.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id),
		planned: async (id) => plan.find((p) => p.id === id) ?? null,
		addPlanned: async (draft) => {
			const row = { ...draft, id: nextId(plan) };
			plan = [...plan, row];
			return row;
		},
		updatePlanned: async (id, patch) => {
			plan = plan.map((p) => (p.id === id ? { ...p, ...patch } : p));
			return plan.find((p) => p.id === id) ?? null;
		},
		removePlanned: async (id) => {
			const kept = plan.filter((p) => p.id !== id);
			const removed = kept.length < plan.length;
			plan = kept;
			return removed;
		},
		proposals: async (since) => proposals.filter((p) => p.status === 'pending' || p.created_on >= since),
		proposal: async (id) => proposals.find((p) => p.id === id) ?? null,
		propose: async (draft) => {
			const row: Proposal = { ...draft, id: nextId(proposals), status: 'pending', created_on: today };
			proposals = [...proposals, row];
			return row;
		},
		markProposal: async (id, from, to) => {
			const changes = proposals.some((p) => p.id === id && p.status === from);
			proposals = proposals.map((p) => (p.id === id && p.status === from ? { ...p, status: to } : p));
			return changes;
		},
	};
};
