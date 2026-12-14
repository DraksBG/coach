import { router } from 'expo-router';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import GoalFacts from '@/features/goals/GoalFacts';
import { useGoals } from '@/features/goals/useGoals';

type GoalSummaryProps = {
	day: string;
};

const GoalSummary = ({ day }: GoalSummaryProps) => {
	const goal = (useGoals().data ?? []).find((item) => !item.done && item.date >= day);
	return (
		<Card>
			<Text variant="heading">{goal ? goal.title : 'Goal'}</Text>
			{goal ? (
				<GoalFacts goal={goal} day={day} />
			) : (
				<Text tone="muted">Pick a goal and the coach plans toward it.</Text>
			)}
			<Button label={goal ? 'All goals' : 'Set a goal'} onPress={() => router.navigate('/goals')} />
		</Card>
	);
};

export default GoalSummary;
