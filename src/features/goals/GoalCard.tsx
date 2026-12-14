import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { Goal } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import { fullDate } from '@/ui/format';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import GoalFacts from '@/features/goals/GoalFacts';

type GoalCardProps = {
	goal: Goal;
	day: string;
	onDone: (done: boolean) => void;
	onRemove: () => void;
};

const planAsk = (goal: Goal) =>
	`My goal is ${goal.title} on ${goal.date}. Plan my next week toward it, around what is already planned.`;

const GoalCard = ({ goal, day, onDone, onRemove }: GoalCardProps) => (
	<Card>
		<Text variant="heading">{goal.title}</Text>
		<Text variant="small" tone="muted">
			Priority {goal.priority}
		</Text>
		{goal.done ? <Text tone="muted">Done, {fullDate(goal.date)}</Text> : <GoalFacts goal={goal} day={day} />}
		{goal.note ? <Text tone="muted">{goal.note}</Text> : null}
		{goal.done ? null : (
			<Button
				label="Plan the next week toward it"
				variant="primary"
				onPress={() => router.navigate({ pathname: '/coach', params: { ask: planAsk(goal) } })}
			/>
		)}
		<View style={styles.actions}>
			<Button label={goal.done ? 'Reopen' : 'Mark as done'} onPress={() => onDone(!goal.done)} />
			<Button label="Remove" variant="danger" onPress={onRemove} />
		</View>
	</Card>
);

export default GoalCard;

const styles = StyleSheet.create({
	actions: { flexDirection: 'row', gap: space.md },
});
