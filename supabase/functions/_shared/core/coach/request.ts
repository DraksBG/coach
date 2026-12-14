import { idArg, refuse } from './args.ts';

export type Decision = { id: number; accept: boolean } | { ids: number[] };

const MAX_IDS = 50;

const idsOf = (value: unknown): number[] =>
	Array.isArray(value) && value.length && value.length <= MAX_IDS
		? value.map((id) => idArg(id, 'every id'))
		: refuse(`ids must list 1 to ${MAX_IDS} proposals`);

export const decisionOf = (value: unknown): Decision => {
	const body = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
	if (body.ids !== undefined) {
		return body.id === undefined ? { ids: idsOf(body.ids) } : refuse('Send either id or ids, not both');
	}
	const id = idArg(body.id);
	return typeof body.accept === 'boolean'
		? { id, accept: body.accept }
		: refuse('accept must be true or false');
};
