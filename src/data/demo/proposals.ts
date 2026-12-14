import { ANSWERED } from '@core/coach/decide';
import { noLongerApplies, STALE } from '@core/coach/retire';
import { splitSummary } from '@core/coach/summary';
import { daysBefore, spokenDay } from '@core/days';
import type { AcceptAllResult, Proposal } from '@/data/types';

export type DemoProposal = Proposal & { batch: string; planId: number | null };

type Plan = readonly { id: number }[];

const on = (today: string, ahead: number) => spokenDay(daysBefore(today, -ahead));

export const demoProposals = (today: string): DemoProposal[] => [
	{
		id: 1,
		batch: 'latest',
		planId: 2,
		summary: `Change "Strength" on ${on(today, 1)}: minutes 45 to 30; details to Squat 3 sets of 6\nDeadlift 2 sets of 5\nCore 8 min`,
		reason: 'Tomorrow follows a hard interval day, so a shorter strength session protects the long run.',
	},
	{
		id: 2,
		batch: 'latest',
		planId: null,
		summary: `Add "Zone 2 ride" on ${on(today, 3)}, 75 min easy cycling: Warm-up 10 min\n55 min steady in zone 2\nCool-down 10 min`,
		reason: 'Your week has no ride yet, and an easy ride adds aerobic work without impact.',
	},
	{
		id: 3,
		batch: 'earlier',
		planId: null,
		summary: `Add "Recovery swim" on ${on(today, 5)}, 30 min easy swimming: 600 m relaxed with a pull buoy`,
		reason: 'An earlier answer suggested a swim for the end of the week.',
	},
];

const GONE = noLongerApplies(STALE.gone);

const gone = (proposal: DemoProposal, plan: Plan) =>
	proposal.planId !== null && !plan.some((session) => session.id === proposal.planId);

export const answered = (waiting: readonly DemoProposal[], plan: Plan, id: number, accept: boolean) => {
	const picked = waiting.find((proposal) => proposal.id === id);
	const problem = !picked ? ANSWERED : accept && gone(picked, plan) ? GONE : null;
	const clears = (proposal: DemoProposal) =>
		proposal.id === id || gone(proposal, plan) || (accept && !problem && proposal.batch !== picked?.batch);
	return { waiting: waiting.filter((proposal) => !clears(proposal)), problem };
};

export const acceptedAll = (
	waiting: readonly DemoProposal[],
	plan: Plan,
	ids: readonly number[],
): { waiting: DemoProposal[]; result: AcceptAllResult } => {
	const asked = waiting.filter((proposal) => ids.includes(proposal.id));
	const failed = asked
		.filter((proposal) => gone(proposal, plan))
		.map((proposal) => ({ id: proposal.id, title: splitSummary(proposal.summary).title, problem: GONE }));
	return {
		waiting: waiting.filter((proposal) => !ids.includes(proposal.id) && !gone(proposal, plan)),
		result: { accepted: asked.length - failed.length, failed },
	};
};
