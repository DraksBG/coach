import { keys } from '@/data/keys';
import { failureNote } from '@/features/proposals/failures';
import { useDataMutation } from '@/features/session/useDataMutation';

type Decision = { id: number; accept: boolean };

const CHANGED = [keys.proposals, keys.plans];

export const useAnswers = () => {
	const one = useDataMutation((data, { id, accept }: Decision) => data.proposals.decide(id, accept), CHANGED);
	const all = useDataMutation((data, ids: readonly number[]) => data.proposals.acceptAll(ids), CHANGED);
	return {
		busy: one.isPending || all.isPending,
		note: one.error?.message ?? all.error?.message ?? failureNote(all.data),
		answer: (id: number, accept: boolean) => {
			all.reset();
			one.mutate({ id, accept });
		},
		acceptAll: (ids: readonly number[]) => {
			one.reset();
			all.mutate(ids);
		},
	};
};
