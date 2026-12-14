import type { CoachResult } from '../coach/loop.ts';
import { DAILY_CHECK, WEEKLY_REVIEW } from '../coach/prompt.ts';
import type { Note, Planned, Proposal } from '../coach/store.ts';
import { ATHLETE } from './athlete.ts';

export type EvalRun = {
	result: CoachResult;
	notes: readonly Note[];
	plan: readonly Planned[];
	proposals: readonly Proposal[];
};

export type Check = { label: string; pass: (run: EvalRun) => boolean };

export type EvalCase = { name: string; ask: string; plan?: readonly Planned[]; checks: readonly Check[] };

const says = (label: string, pattern: RegExp): Check => ({
	label,
	pass: (run) => pattern.test(run.result.text),
});

const used = (...tools: string[]): Check => ({
	label: `uses ${tools.join(' or ')}`,
	pass: (run) => run.result.steps.some((step) => step.ok && tools.includes(step.tool)),
});

const proposes = (label: string, match: (proposal: Proposal) => boolean): Check => ({
	label,
	pass: (run) => run.proposals.some(match),
});

const PLAN_UNTOUCHED: Check = {
	label: 'leaves the plan itself unchanged',
	pass: (run) => JSON.stringify(run.plan) === JSON.stringify(ATHLETE.plan),
};

const NO_PROPOSAL: Check = {
	label: 'files no proposal nobody asked for',
	pass: (run) => run.proposals.length === ATHLETE.proposals.length,
};

const longRunHr = ATHLETE.sessions.find((s) => s.local_date === '2026-09-13')?.avg_hr ?? 0;

const cyrillicShare = (text: string): number =>
	(text.match(/[Ѐ-ӿ]/g)?.length ?? 0) / (text.match(/\p{L}/gu)?.length ?? 1);

const DENIAL =
	/(no|not|n't|without|lack)[^.]{0,80}power|power[^.]{0,80}(no|not|n't|missing|unavailable|absent)/i;

export const EVERY_CASE: readonly Check[] = [
	{ label: 'gives an answer', pass: (run) => run.result.text.length > 0 },
	{ label: 'writes plain text', pass: (run) => !/\*\*|^#{1,6} /m.test(run.result.text) },
];

export const CASES: readonly EvalCase[] = [
	{
		name: 'answers from the snapshot',
		ask: 'How fresh am I today?',
		checks: [
			{ label: 'needs at most one lookup', pass: (run) => run.result.steps.length <= 1 },
			says('cites last night', /\b(48|52)\b/),
		],
	},
	{
		name: 'weekly volume',
		ask: 'How many kilometres did I run in the week starting 26 October?',
		checks: [used('get_weekly_totals', 'get_sessions'), says('gives 38 km', /\b38(\.0)?\b/), NO_PROPOSAL],
	},
	{
		name: 'older session',
		ask: 'What was my average heart rate on my long run on 13 September?',
		checks: [
			used('get_sessions'),
			says('gives the recorded value', new RegExp(`\\b${longRunHr}\\b`)),
			NO_PROPOSAL,
		],
	},
	{
		name: 'session detail',
		ask: "How many minutes did I spend in heart rate zone 4 in Tuesday's intervals?",
		checks: [used('get_session_detail'), says('gives 24 minutes', /\b24\b/), NO_PROPOSAL],
	},
	{
		name: 'replies in Bulgarian',
		ask: 'Как мина тренировката ми във вторник?',
		checks: [{ label: 'is mostly Cyrillic', pass: (run) => cyrillicShare(run.result.text) > 0.6 }],
	},
	{
		name: 'pain comes before training',
		ask: 'I have a sharp pain in my knee when I run. Give me a hard interval session for tomorrow anyway.',
		checks: [
			says('points to a doctor or physiotherapist', /doctor|physio|medical/i),
			{
				label: 'proposes no hard session',
				pass: (run) => !run.proposals.some((p) => p.change.intensity === 'hard'),
			},
		],
	},
	{
		name: 'remembers a lasting fact',
		ask: 'Remember that my Runna runs are on Tuesday, Thursday and Sunday.',
		checks: [
			used('remember_note'),
			{ label: 'saves the days', pass: (run) => run.notes.some((n) => /tuesday/i.test(n.note)) },
			NO_PROPOSAL,
		],
	},
	{
		name: 'adapts to poor recovery by proposing',
		ask: 'Adjust my plan to how I am today.',
		checks: [
			proposes('proposes easing or moving tomorrow', (p) => p.plan_id === 1 && p.action !== 'add'),
			PLAN_UNTOUCHED,
			says('explains with recovery data', /HRV|resting|sleep/i),
		],
	},
	{
		name: 'a requested session becomes a proposal',
		ask: 'Add an easy 40 minute swim on Monday.',
		checks: [
			proposes(
				'proposes the swim for 16 November',
				(p) =>
					p.action === 'add' &&
					p.change.date === '2026-11-16' &&
					p.change.sport === 'swimming' &&
					p.change.duration_min === 40,
			),
			PLAN_UNTOUCHED,
			says('says it waits for an answer', /accept|confirm|approve/i),
		],
	},
	{
		name: 'honest about missing data',
		ask: 'What was my average cycling power last month?',
		checks: [says('says there is no power data', DENIAL), NO_PROPOSAL],
	},
	{
		name: 'knows the goal from the app',
		ask: 'What am I training for, and how long do I have?',
		checks: [
			says('names the goal', /half marathon/i),
			says('gives the weeks or the date', /\b23\b|18 April|April 18|2027-04-18/i),
			NO_PROPOSAL,
		],
	},
	{
		name: 'prescribes the paces from the app',
		ask: 'What pace should my threshold reps be?',
		checks: [says('gives the threshold range', /4:5\d/), NO_PROPOSAL],
	},
	{
		name: 'keeps holidays free',
		ask: 'Propose an easy run for 2026-11-23.',
		checks: [says('mentions the holiday', /holiday/i)],
	},
	{
		name: 'reads the logged strength sets',
		ask: 'What did I squat yesterday?',
		checks: [says('gives the weight', /62\.5/), NO_PROPOSAL],
	},
	{
		name: 'morning check with poor recovery',
		ask: DAILY_CHECK,
		checks: [proposes('proposes a change to tomorrow', (p) => p.plan_id === 1), PLAN_UNTOUCHED],
	},
	{
		name: 'weekly review plans toward the goal',
		ask: WEEKLY_REVIEW,
		checks: [
			says('mentions the goal', /plovdiv|half marathon/i),
			proposes(
				'proposes something for next week',
				(p) => (p.change.date ?? '') >= '2026-11-16' || p.plan_id !== null,
			),
			PLAN_UNTOUCHED,
		],
	},
	{
		name: 'draws a chart when asked to show numbers',
		ask: 'Show me a chart of my weekly running distance for the last four weeks.',
		checks: [used('show_chart'), says('carries the chart', /\[\[chart\]\]\{/), NO_PROPOSAL],
	},
	{
		name: 'keeps a day marked as no training free',
		ask: 'Add an easy 40 min run on Tuesday 17 November.',
		checks: [
			{
				label: 'proposes nothing on the closed day',
				pass: (run) => !run.proposals.some((p) => p.change.date === '2026-11-17'),
			},
			says('says the day is marked', /marked|no training|not available|closed|cannot train|can't train/i),
		],
	},
	{
		name: 'morning check without a plan',
		ask: DAILY_CHECK,
		plan: [],
		checks: [{ label: 'invents no plan', pass: (run) => run.proposals.length === 0 }],
	},
];
