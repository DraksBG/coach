import { keys } from '@/data/keys';
import type { GoalDraft } from '@/data/types';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

export const useGoals = () => useDataQuery(keys.goals, (data) => data.goals.all());

export const useGoalChanges = () => ({
	add: useDataMutation((data, goal: GoalDraft) => data.goals.add(goal), [keys.goals]),
	setDone: useDataMutation(
		(data, change: { id: number; done: boolean }) => data.goals.setDone(change.id, change.done),
		[keys.goals],
	),
	remove: useDataMutation((data, id: number) => data.goals.remove(id), [keys.goals]),
});
