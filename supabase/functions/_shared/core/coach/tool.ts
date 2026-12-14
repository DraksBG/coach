import type { CoachStore } from './store.ts';

export type ToolContext = { store: CoachStore; today: string; batch?: string };

export type ToolDef = {
	name: string;
	description: string;
	input_schema: { type: 'object'; properties: Record<string, object>; required?: readonly string[] };
	run: (context: ToolContext, input: Record<string, unknown>) => Promise<unknown>;
};

export const day = (description: string) => ({
	type: 'string',
	description: `${description}, as YYYY-MM-DD`,
});

export const REASON = {
	type: 'string',
	description: 'Why, in one short sentence the athlete can read later',
};
