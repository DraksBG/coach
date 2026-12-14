import { INTENSITIES, PLAN_SOURCES, PLAN_SPORTS } from '../plan.ts';
import { idArg } from './args.ts';
import { draftOf, patchOf, planCheck, reasonOf } from './planRules.ts';
import { addSummary, changeSummary, editable, nearby, removeSummary } from './proposals.ts';
import { retireClashes } from './retire.ts';
import type { ProposalDraft } from './store.ts';
import { day, REASON, type ToolContext, type ToolDef } from './tool.ts';

const FIELDS = {
	date: day('The day of the session, today or later'),
	sport: { type: 'string', enum: PLAN_SPORTS },
	title: { type: 'string', description: 'Short name, for example "Threshold intervals"' },
	details: {
		type: 'string',
		description:
			'The steps and targets in plain words, for example "15 min easy, 5 x 6 min at 4:30/km with 2 min jog, 10 min easy"',
	},
	duration_min: { type: 'integer', description: 'Total minutes, 5 to 600' },
	intensity: { type: 'string', enum: INTENSITIES },
	source: {
		type: 'string',
		enum: PLAN_SOURCES,
		description:
			'coach for your own sessions (default), runna for a session the athlete reports from the Runna app',
	},
};

const PLAN_ID = { type: 'integer', description: 'The number after "plan" in a planned session line' };

const WAITING = 'Waiting for the athlete to accept or decline in the app. The plan is unchanged until then.';

const file = async (
	{ store, today, batch }: ToolContext,
	draft: ProposalDraft,
	warnings: readonly string[],
) => {
	const proposal = await store.propose({ ...draft, batch: batch ?? '' });
	const replaced = await retireClashes(store, proposal, today);
	return {
		proposal_id: proposal.id,
		proposed: proposal.summary,
		status: WAITING,
		warnings,
		replaced: replaced.map((other) => ({ proposal_id: other.id, proposed: other.summary })),
	};
};

export const proposeNewSession: ToolDef = {
	name: 'propose_new_session',
	description:
		'Propose adding a session to the training plan. The athlete sees the proposal in the app and it enters the plan only if they accept. Returns warnings when the day or its neighbours look overloaded; act on them.',
	input_schema: {
		type: 'object',
		properties: { ...FIELDS, reason: REASON },
		required: ['date', 'sport', 'title', 'duration_min', 'intensity', 'reason'],
	},
	run: async (context, input) => {
		const { store, today } = context;
		const session = draftOf(input, today);
		const warnings = planCheck(session, await nearby(store, session.date));
		const draft = { action: 'add' as const, plan_id: null, change: session, summary: addSummary(session) };
		return file(context, { ...draft, reason: reasonOf(input) }, warnings);
	},
};

export const proposeSessionChange: ToolDef = {
	name: 'propose_session_change',
	description:
		'Propose changing a planned session of today or later: move it to another day, shorten it, ease or raise it, or rewrite its steps. Give only the fields that change, plus the reason. It takes effect only if the athlete accepts.',
	input_schema: {
		type: 'object',
		properties: { plan_id: PLAN_ID, ...FIELDS, reason: REASON },
		required: ['plan_id', 'reason'],
	},
	run: async (context, input) => {
		const { store, today } = context;
		const current = await editable(store, idArg(input.plan_id, 'plan_id'), today);
		const change = patchOf(input, today);
		const next = { ...current, ...change };
		const warnings = planCheck(next, await nearby(store, next.date, current.id));
		const draft = {
			action: 'update' as const,
			plan_id: current.id,
			change,
			summary: changeSummary(current, change),
		};
		return file(context, { ...draft, reason: reasonOf(input) }, warnings);
	},
};

export const proposeSessionRemoval: ToolDef = {
	name: 'propose_session_removal',
	description:
		'Propose removing a planned session of today or later. It leaves the plan only if the athlete accepts.',
	input_schema: {
		type: 'object',
		properties: { plan_id: PLAN_ID, reason: REASON },
		required: ['plan_id', 'reason'],
	},
	run: async (context, input) => {
		const { store, today } = context;
		const reason = reasonOf(input);
		const current = await editable(store, idArg(input.plan_id, 'plan_id'), today);
		const draft = {
			action: 'remove' as const,
			plan_id: current.id,
			change: {},
			summary: removeSummary(current),
		};
		return file(context, { ...draft, reason }, []);
	},
};
