import type { CoachStore, Proposal } from './store.ts';

export const STALE = {
	passed: 'its day has passed',
	gone: 'the session it changes is no longer in the plan',
} as const;

export const noLongerApplies = (reason: string): string => `That proposal no longer applies: ${reason}.`;

const batchOf = (proposal: Proposal): string => proposal.batch ?? '';

const waiting = async (store: CoachStore, today: string): Promise<Proposal[]> =>
	(await store.proposals(today)).filter((proposal) => proposal.status === 'pending');

const sessionOf = async (store: CoachStore, proposal: Proposal) =>
	proposal.plan_id === null ? null : store.planned(proposal.plan_id);

export const dayOf = async (store: CoachStore, proposal: Proposal): Promise<string | null> =>
	proposal.change.date ?? (await sessionOf(store, proposal))?.date ?? null;

export const staleness = async (
	store: CoachStore,
	proposal: Proposal,
	today: string,
): Promise<string | null> => {
	const session = await sessionOf(store, proposal);
	if (proposal.action !== 'add' && !session) {
		return STALE.gone;
	}
	const days = [session?.date, proposal.change.date].filter((day) => day !== undefined);
	return !days.length || days.some((day) => day < today) ? STALE.passed : null;
};

const retire = async (
	store: CoachStore,
	today: string,
	goes: (proposal: Proposal) => Promise<boolean>,
): Promise<Proposal[]> => {
	const replaced: Proposal[] = [];
	for (const proposal of await waiting(store, today)) {
		if ((await goes(proposal)) && (await store.markProposal(proposal.id, 'pending', 'replaced'))) {
			replaced.push(proposal);
		}
	}
	return replaced;
};

export const retireStale = (store: CoachStore, today: string): Promise<Proposal[]> =>
	retire(store, today, async (proposal) => (await staleness(store, proposal, today)) !== null);

export const retireClashes = async (
	store: CoachStore,
	fresh: Proposal,
	today: string,
): Promise<Proposal[]> => {
	const freshDay = await dayOf(store, fresh);
	return retire(
		store,
		today,
		async (other) =>
			other.id !== fresh.id &&
			batchOf(other) !== batchOf(fresh) &&
			((await dayOf(store, other)) === freshDay ||
				(fresh.plan_id !== null && other.plan_id === fresh.plan_id)),
	);
};

export const retireOthers = (store: CoachStore, accepted: Proposal, today: string): Promise<Proposal[]> =>
	retire(store, today, async (other) => other.id !== accepted.id && batchOf(other) !== batchOf(accepted));
