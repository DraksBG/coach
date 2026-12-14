import { refuse } from './args.ts';
import { APPLY } from './proposals.ts';
import { noLongerApplies, retireOthers, retireStale, staleness } from './retire.ts';
import type { CoachStore, Proposal, ProposalStatus } from './store.ts';
import { splitSummary } from './summary.ts';

export const ANSWERED = 'That change has already been answered';

export type Failure = { id: number; title: string; problem: string };

export type AcceptAllResult = { accepted: number; failed: Failure[] };

const CLOSED: Record<ProposalStatus, string> = {
	pending: ANSWERED,
	accepted: ANSWERED,
	declined: ANSWERED,
	replaced: 'That proposal no longer applies.',
};

const claim = async (store: CoachStore, proposal: Proposal | null, today: string): Promise<Proposal> => {
	if (proposal?.status !== 'pending') {
		return refuse(proposal ? CLOSED[proposal.status] : ANSWERED);
	}
	const stale = await staleness(store, proposal, today);
	if (stale) {
		return refuse(noLongerApplies(stale));
	}
	return (await store.markProposal(proposal.id, 'pending', 'accepted')) ? proposal : refuse(ANSWERED);
};

const acceptOne = async (store: CoachStore, proposal: Proposal | null, today: string): Promise<Proposal> => {
	const claimed = await claim(store, proposal, today);
	try {
		await APPLY[claimed.action](store, claimed, today);
	} catch (error) {
		await store.markProposal(claimed.id, 'accepted', 'pending');
		throw error;
	}
	return claimed;
};

export const decide = async (
	store: CoachStore,
	id: number,
	accept: boolean,
	today: string,
): Promise<void> => {
	try {
		if (!accept) {
			return (await store.markProposal(id, 'pending', 'declined')) ? undefined : refuse(ANSWERED);
		}
		await retireOthers(store, await acceptOne(store, await store.proposal(id), today), today);
	} finally {
		await retireStale(store, today);
	}
};

const requested = async (store: CoachStore, ids: readonly number[]): Promise<Proposal[]> =>
	(await Promise.all([...new Set(ids)].map((id) => store.proposal(id))))
		.filter((proposal) => proposal !== null)
		.sort((a, b) => a.id - b.id);

const failure = (proposal: Proposal, error: unknown): Failure => ({
	id: proposal.id,
	title: splitSummary(proposal.summary).title,
	problem: error instanceof Error ? error.message : 'The change could not be applied',
});

export const acceptAll = async (
	store: CoachStore,
	ids: readonly number[],
	today: string,
): Promise<AcceptAllResult> => {
	const asked = await requested(store, ids);
	const failed: Failure[] = [];
	for (const proposal of asked) {
		await acceptOne(store, proposal, today).catch((error: unknown) => failed.push(failure(proposal, error)));
	}
	await retireStale(store, today);
	return { accepted: asked.length - failed.length, failed };
};
