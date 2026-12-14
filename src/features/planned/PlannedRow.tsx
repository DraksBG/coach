import type { PlanStatus } from '@core/plan';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Planned } from '@/data/types';
import { feedback } from '@/ui/feedback';
import { dayLabel } from '@/ui/format';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';
import { INTENSITY_TONE, STATUS_LOOK } from '@/features/planned/looks';

type PlannedRowProps = {
	session: Planned;
	status: PlanStatus;
};

const PlannedRow = ({ session, status }: PlannedRowProps) => {
	const theme = useTheme();
	const look = STATUS_LOOK[status];
	return (
		<Pressable
			accessibilityRole="link"
			accessibilityLabel={`Open ${session.title}, ${dayLabel(session.date)}`}
			onPress={() => router.navigate({ pathname: '/workout/[id]', params: { id: session.id } })}
			style={({ pressed }) => [styles.row, pressed && feedback.pressed]}
		>
			<View style={[styles.bar, { backgroundColor: theme[INTENSITY_TONE[session.intensity]] }]} />
			<View style={styles.body}>
				<View style={styles.head}>
					<Text variant="small" tone="muted">
						{dayLabel(session.date)}
					</Text>
					<Text variant="small" tone={look.tone}>
						{look.label}
					</Text>
				</View>
				<Text variant="strong">{session.title}</Text>
				<Text variant="small" tone="muted">
					{[session.sport, `${session.durationMin} min`, session.intensity, `from ${session.source}`].join(
						', ',
					)}
				</Text>
				{session.details ? <Text>{session.details}</Text> : null}
			</View>
		</Pressable>
	);
};

export default PlannedRow;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', gap: space.md, minHeight: size.touch },
	bar: { width: space.xs, borderRadius: radius.bar },
	body: { flex: 1, minWidth: 0, gap: space.xxs },
	head: { flexDirection: 'row', justifyContent: 'space-between' },
});
