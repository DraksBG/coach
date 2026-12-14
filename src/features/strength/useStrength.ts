import { daysBefore } from '@core/days';
import { keys } from '@/data/keys';
import type { SetDraft } from '@/data/types';
import { today } from '@/features/session/today';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

const HISTORY_DAYS = 180;

export const useStrength = () => {
	const day = today();
	const since = daysBefore(day, HISTORY_DAYS);
	return {
		day,
		sets: useDataQuery(keys.strength(since), (data) => data.strength.since(since)),
		add: useDataMutation((data, set: SetDraft) => data.strength.add(set), [keys.strengths]),
		remove: useDataMutation((data, id: number) => data.strength.remove(id), [keys.strengths]),
	};
};
