import { snapshotOf } from './athlete.ts';
import { chartSpec, withCharts, type ChartSpec } from './chart.ts';
import { runCoach, type CoachResult, type Message, type Model, type Step } from './loop.ts';
import { plainText } from './plain.ts';
import { COACH_PROMPT } from './prompt.ts';
import { retireStale } from './retire.ts';
import type { CoachStore } from './store.ts';
import { toolRunner } from './tools.ts';

const MAX_TURNS = 8;

const chartsOf = (steps: readonly Step[]): ChartSpec[] =>
	steps.filter((step) => step.ok && step.tool === 'show_chart').map((step) => chartSpec(step.input));

export type CoachDeps = {
	store: CoachStore;
	today: string;
	makeModel: (system: string) => Model;
	readOnly?: boolean;
	batch?: string;
};

export const coachTurn = async (
	{ store, today, makeModel, readOnly = false, batch = String(Date.now()) }: CoachDeps,
	messages: readonly Message[],
): Promise<CoachResult> => {
	await retireStale(store, today);
	const system = `${COACH_PROMPT}\n\n${await snapshotOf(store, today)}`;
	const result = await runCoach(
		makeModel(system),
		toolRunner({ store, today, batch }, readOnly),
		messages,
		MAX_TURNS,
	);
	return { ...result, text: withCharts(plainText(result.text), chartsOf(result.steps)) };
};
