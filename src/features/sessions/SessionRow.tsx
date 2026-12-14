import { sportFamily } from '@core/plan';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Activity } from '@/data/types';
import { feedback } from '@/ui/feedback';
import { dayLabel, duration, km } from '@/ui/format';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';
import { SPORT_LOOK } from '@/features/sport/looks';

type SessionRowProps = {
	activity: Activity;
};

const noteOf = (activity: Activity) =>
	[dayLabel(activity.localDate), activity.distanceM ? km(activity.distanceM) : null]
		.filter(Boolean)
		.join(', ');

const SessionRow = ({ activity }: SessionRowProps) => {
	const theme = useTheme();
	const look = SPORT_LOOK[sportFamily(activity.sport)];
	return (
		<Pressable
			accessibilityRole="link"
			accessibilityLabel={`Review ${activity.name || look.label}, ${noteOf(activity)}`}
			onPress={() => router.navigate({ pathname: '/session/[id]', params: { id: activity.id } })}
			style={({ pressed }) => [styles.row, pressed && feedback.pressed]}
		>
			<View style={[styles.bar, { backgroundColor: theme[look.tone] }]} />
			<View style={styles.middle}>
				<Text variant="strong">{activity.name || look.label}</Text>
				<Text variant="small" tone="muted">
					{noteOf(activity)}
				</Text>
			</View>
			<View style={styles.end}>
				<Text variant="number">{duration(activity.durationS)}</Text>
				{activity.load === null ? null : (
					<Text variant="tiny" tone="muted">
						Load {Math.round(activity.load)}
					</Text>
				)}
			</View>
		</Pressable>
	);
};

export default SessionRow;

const styles = StyleSheet.create({
	row: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space.md },
	bar: { width: space.xs, alignSelf: 'stretch', borderRadius: radius.bar },
	middle: { flex: 1, minWidth: 0, gap: space.xxs },
	end: { alignItems: 'flex-end' },
});
