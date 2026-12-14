import { similarBefore } from '@core/compare';
import { daysBefore } from '@core/days';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { keys } from '@/data/keys';
import type { Activity } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import { fullDate } from '@/ui/format';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { compareRows } from '@/features/review/compareRows';
import { useDataQuery } from '@/features/session/useDataQuery';

type CompareCardProps = {
	activity: Activity;
};

const LOOK_BACK_DAYS = 365;

const CompareCard = ({ activity }: CompareCardProps) => {
	const from = daysBefore(activity.localDate, LOOK_BACK_DAYS);
	const earlier = useDataQuery(keys.activitiesBetween(from, activity.localDate), (data) =>
		data.activities.between(from, activity.localDate),
	);
	const before = similarBefore(activity, earlier.data ?? []);
	if (!before) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Against a similar session</Text>
			<View style={styles.row}>
				<View style={styles.label} />
				<View style={styles.cell}>
					<Text variant="small" tone="muted">
						This one
					</Text>
				</View>
				<View style={styles.cell}>
					<Text variant="small" tone="muted">
						{fullDate(before.localDate)}
					</Text>
				</View>
			</View>
			{compareRows(activity, before).map((row) => (
				<View key={row.label} style={styles.row}>
					<View style={styles.label}>
						<Text tone="muted">{row.label}</Text>
					</View>
					<View style={styles.cell}>
						<Text variant="strong">{row.now}</Text>
					</View>
					<View style={styles.cell}>
						<Text>{row.before}</Text>
					</View>
				</View>
			))}
			<Button label="Open the earlier session" onPress={() => router.navigate(`/session/${before.id}`)} />
		</Card>
	);
};

export default CompareCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', gap: space.sm, alignItems: 'baseline' },
	label: { flex: 1.3, minWidth: 0 },
	cell: { flex: 1, minWidth: 0, alignItems: 'flex-end' },
});
