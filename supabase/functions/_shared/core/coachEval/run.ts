import { memoryStore } from '../coach/memoryStore.ts';
import { coachTurn, type CoachDeps } from '../coach/turn.ts';
import { daysBefore } from '../days.ts';
import { ATHLETE, TODAY } from './athlete.ts';
import { CASES, EVERY_CASE, type EvalCase } from './cases.ts';

const BATCH = 3;

type MakeModel = CoachDeps['makeModel'];

const attempt = async (makeModel: MakeModel, item: EvalCase) => {
	const store = memoryStore({ ...ATHLETE, plan: item.plan ?? ATHLETE.plan }, TODAY);
	const result = await coachTurn({ store, today: TODAY, makeModel }, [{ role: 'user', content: item.ask }]);
	const run = {
		result,
		notes: await store.notes(),
		plan: await store.plan(TODAY, daysBefore(TODAY, -60)),
		proposals: await store.proposals(TODAY),
	};
	const failed = [...EVERY_CASE, ...item.checks]
		.filter((check) => !check.pass(run))
		.map((check) => check.label);
	return {
		ok: failed.length === 0,
		failed,
		tools: result.steps.map((step) => step.tool),
		turns: result.turns,
		usage: result.usage,
		reply: result.text,
	};
};

export const runCase = async (makeModel: MakeModel, item: EvalCase) => {
	try {
		return { name: item.name, ...(await attempt(makeModel, item)) };
	} catch (error) {
		const failed = [error instanceof Error ? error.message : 'The case crashed'];
		return { name: item.name, ok: false, failed, tools: [], turns: 0, usage: null, reply: '' };
	}
};

export const runEvals = async (makeModel: MakeModel) => {
	const cases: Awaited<ReturnType<typeof runCase>>[] = [];
	for (let start = 0; start < CASES.length; start += BATCH) {
		cases.push(
			...(await Promise.all(CASES.slice(start, start + BATCH).map((item) => runCase(makeModel, item)))),
		);
	}
	return { passed: cases.filter((item) => item.ok).length, total: cases.length, cases };
};
