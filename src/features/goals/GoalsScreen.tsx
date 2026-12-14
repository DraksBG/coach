import { router } from 'expo-router';
import Button from '@/ui/Button';
import Empty from '@/ui/Empty';
import ErrorNote from '@/ui/ErrorNote';
import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import GoalCard from '@/features/goals/GoalCard';
import GoalForm from '@/features/goals/GoalForm';
import SeasonCard from '@/features/goals/SeasonCard';
import { useGoalChanges, useGoals } from '@/features/goals/useGoals';
import { today } from '@/features/session/today';

const PICK_ASK =
	'Help me pick a goal. Look at my training history and suggest two or three realistic goals with dates.';

const GoalsScreen = () => {
	const day = today();
	const goals = useGoals();
	const { add, setDone, remove } = useGoalChanges();
	const error = add.error ?? setDone.error ?? remove.error;
	return (
		<Screen top>
			<PageHeader title="Goals" note="The coach plans toward the goals you keep here." />
			<Loaded query={goals}>
				{(list) => (
					<>
						{list.length ? null : (
							<Empty text="No goal yet. Add one below, or let the coach suggest a few." />
						)}
						<SeasonCard goals={list} day={day} />
						{[...list]
							.sort((a, b) => Number(a.done) - Number(b.done))
							.map((goal) => (
								<GoalCard
									key={goal.id}
									goal={goal}
									day={day}
									onDone={(done) => setDone.mutate({ id: goal.id, done })}
									onRemove={() => remove.mutate(goal.id)}
								/>
							))}
					</>
				)}
			</Loaded>
			{error ? <ErrorNote text={error.message} /> : null}
			<Button
				label="Ask the coach to suggest a goal"
				onPress={() => router.navigate({ pathname: '/coach', params: { ask: PICK_ASK } })}
			/>
			<GoalForm day={day} busy={add.isPending} onAdd={add.mutate} />
		</Screen>
	);
};

export default GoalsScreen;
