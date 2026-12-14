import type { ToolRun } from './loop.ts';
import type { ToolContext, ToolDef } from './tool.ts';
import { showChart } from './toolChart.ts';
import { getTrainingLoad, getWeeklyTotals } from './toolLoad.ts';
import { forgetNote, rememberNote } from './toolNotes.ts';
import { getPlan } from './toolPlan.ts';
import { proposeNewSession, proposeSessionChange, proposeSessionRemoval } from './toolPropose.ts';
import { getRecovery } from './toolRecovery.ts';
import { getSessionDetail, getSessions } from './toolSessions.ts';

export const TOOLS: readonly ToolDef[] = [
	getSessions,
	getSessionDetail,
	getRecovery,
	getTrainingLoad,
	getWeeklyTotals,
	getPlan,
	proposeNewSession,
	proposeSessionChange,
	proposeSessionRemoval,
	rememberNote,
	forgetNote,
	showChart,
];

export const toolSpecs = TOOLS.map(({ name, description, input_schema }) => ({
	name,
	description,
	input_schema,
}));

const PROPOSING = 'propose_';

export const toolRunner =
	(context: ToolContext, readOnly = false): ToolRun =>
	async (name, input) => {
		const tool = TOOLS.find((item) => item.name === name);
		if (!tool) {
			throw new Error(`There is no tool called ${name}`);
		}
		if (readOnly && name.startsWith(PROPOSING)) {
			throw new Error('You cannot propose plan changes here');
		}
		return tool.run(context, input && typeof input === 'object' ? (input as Record<string, unknown>) : {});
	};
