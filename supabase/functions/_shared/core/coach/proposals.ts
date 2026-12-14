import { daysBefore, spokenDay } from '../days.ts';
import { futureDay, planCheck } from './planRules.ts';
import type { CoachStore, Planned, Proposal, SessionFields } from './store.ts';

const LABELS: { [K in keyof SessionFields]: string } = {
	date: 'day',
	sport: 'sport',
	title: 'title',
	details: 'steps',
	duration_min: 'minutes',
	intensity: 'intensity',
	source: 'origin',
};

export const addSummary = (session: SessionFields): string =>
	`Add "${session.title}" on ${spokenDay(session.date)}, ${session.duration_min} min ${session.intensity} ${session.sport}${
		session.details ? `: ${session.details}` : ''
	}`;

const shown = (field: keyof SessionFields, value: unknown): string =>
	field === 'date' && typeof value === 'string' ? spokenDay(value) : String(value);

export const changeSummary = (current: Planned, patch: Partial<SessionFields>): string => {
	const changes = Object.entries(patch).map(([key, value]) => {
		const field = key as keyof SessionFields;
		return field === 'details'
			? `steps: ${value}`
			: `${LABELS[field]} ${shown(field, current[field])} to ${shown(field, value)}`;
	});
	return `Change "${current.title}" on ${spokenDay(current.date)}: ${changes.join('; ')}`;
};

export const removeSummary = (current: Planned): string =>
	`Remove "${current.title}" on ${spokenDay(current.date)}, ${current.sport}`;

export const nearby = async (store: CoachStore, date: string, except?: number): Promise<Planned[]> =>
	(await store.plan(daysBefore(date, 1), daysBefore(date, -1))).filter((other) => other.id !== except);

export const editable = async (store: CoachStore, id: number | null, today: string): Promise<Planned> => {
	const current = id === null ? null : await store.planned(id);
	if (!current) {
		throw new Error('No planned session has that id');
	}
	if (current.date < today) {
		throw new Error('Past sessions cannot be changed');
	}
	return current;
};

export const APPLY: Record<
	Proposal['action'],
	(store: CoachStore, proposal: Proposal, today: string) => Promise<void>
> = {
	add: async (store, proposal, today) => {
		const session = proposal.change as SessionFields;
		planCheck(session, await nearby(store, futureDay(session.date, today)));
		await store.addPlanned({ ...session, change_note: proposal.reason });
	},
	update: async (store, proposal, today) => {
		const current = await editable(store, proposal.plan_id, today);
		const next = { ...current, ...proposal.change };
		planCheck(next, await nearby(store, futureDay(next.date, today), current.id));
		await store.updatePlanned(current.id, { ...proposal.change, change_note: proposal.reason });
	},
	remove: async (store, proposal, today) => {
		await store.removePlanned((await editable(store, proposal.plan_id, today)).id);
	},
};
