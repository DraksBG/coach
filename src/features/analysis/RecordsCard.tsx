import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import { feedback } from '@/ui/feedback';
import { fullDate } from '@/ui/format';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { size, space } from '@/ui/theme';
import type { RecordRow } from '@/features/analysis/records';

type RecordsCardProps = {
	rows: readonly RecordRow[];
};

const open = (id: number | null) =>
	id === null ? undefined : router.navigate({ pathname: '/session/[id]', params: { id } });

const RecordsCard = ({ rows }: RecordsCardProps) => (
	<Card>
		<Text variant="heading">Records in this period</Text>
		{rows.length ? null : <Empty text="No records yet in this period." />}
		<Rows>
			{rows.map((row) => (
				<Pressable
					key={row.label}
					accessibilityRole="link"
					accessibilityLabel={`${row.label}, ${row.value}, ${fullDate(row.date)}`}
					onPress={() => open(row.id)}
					style={({ pressed }) => [styles.row, pressed && feedback.pressed]}
				>
					<View style={styles.text}>
						<Text variant="strong">{row.label}</Text>
						<Text variant="small" tone="muted">
							{fullDate(row.date)}
						</Text>
					</View>
					<Text variant="number">{row.value}</Text>
				</Pressable>
			))}
		</Rows>
	</Card>
);

export default RecordsCard;

const styles = StyleSheet.create({
	row: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0, gap: space.xxs },
});
