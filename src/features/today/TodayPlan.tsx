import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import PlannedRow from '@/features/planned/PlannedRow';
import { usePlanned } from '@/features/planned/usePlanned';

type TodayPlanProps = {
	day: string;
};

const NOW_ASK = 'I have time to train today. Propose one session that fits my week and how I am today.';

const swapAsk = (title: string) =>
	`Swap today's session, ${title}, for something that fits how I am today. Propose the change.`;

const TodayPlan = ({ day }: TodayPlanProps) => {
	const rows = usePlanned(day, day).data ?? [];
	const next = rows.find((row) => row.status === 'planned');
	return (
		<Card>
			<Text variant="heading">Today&apos;s session</Text>
			{rows.length ? null : (
				<>
					<Text tone="muted">Nothing is planned for today.</Text>
					<Button
						label="Ask for a session today"
						onPress={() => router.navigate({ pathname: '/coach', params: { ask: NOW_ASK } })}
					/>
				</>
			)}
			{rows.map((row) => (
				<PlannedRow key={row.session.id} {...row} />
			))}
			{next ? (
				<View style={styles.actions}>
					<View style={styles.main}>
						<Button
							label="Start session"
							variant="primary"
							onPress={() => router.navigate({ pathname: '/workout/[id]', params: { id: next.session.id } })}
						/>
					</View>
					<Button
						label="Swap"
						onPress={() =>
							router.navigate({ pathname: '/coach', params: { ask: swapAsk(next.session.title) } })
						}
					/>
				</View>
			) : null}
		</Card>
	);
};

export default TodayPlan;

const styles = StyleSheet.create({
	actions: { flexDirection: 'row', gap: space.md },
	main: { flex: 1 },
});
