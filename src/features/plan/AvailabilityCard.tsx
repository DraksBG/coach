import { AVAILABLE, nextState, stateOf } from '@core/availability';
import { daysBefore } from '@core/days';
import { Pressable, StyleSheet, View } from 'react-native';
import { keys } from '@/data/keys';
import Card from '@/ui/Card';
import ErrorNote from '@/ui/ErrorNote';
import { feedback } from '@/ui/feedback';
import { dayNumber, fullDate, weekdayLetters } from '@/ui/format';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

type AvailabilityCardProps = {
	day: string;
};

const DAYS = 14;

const AvailabilityCard = ({ day }: AvailabilityCardProps) => {
	const theme = useTheme();
	const to = daysBefore(day, -(DAYS - 1));
	const saved = useDataQuery(keys.availability, (data) => data.availability.between(day, to)).data ?? [];
	const set = useDataMutation(
		(data, change: { date: string; minutes: number | null }) =>
			data.availability.set(change.date, change.minutes),
		[keys.availability],
	);
	const fill = { free: theme.surface, short: theme.accentSoft, none: theme.over } as const;
	return (
		<Card>
			<Text variant="heading">When you can train</Text>
			<Text tone="muted">
				Tap a day to mark it short (45 minutes at most) or no training. The coach plans around it.
			</Text>
			<View style={styles.grid}>
				{Array.from({ length: DAYS }, (_, index) => daysBefore(day, -index)).map((date) => {
					const state = stateOf(saved.find((row) => row.date === date)?.minutes);
					const label = AVAILABLE.find((row) => row.key === state)?.label ?? '';
					return (
						<Pressable
							key={date}
							accessibilityRole="button"
							accessibilityLabel={`${fullDate(date)}: ${label}`}
							onPress={() => set.mutate({ date, minutes: nextState(state).minutes })}
							style={({ pressed }) => [
								styles.day,
								{ backgroundColor: fill[state], borderColor: theme.line },
								pressed && feedback.pressed,
							]}
						>
							<Text variant="small" tone={state === 'none' ? 'onAccent' : 'muted'}>
								{weekdayLetters(date)} {dayNumber(date)}
							</Text>
							<Text variant="small" tone={state === 'none' ? 'onAccent' : 'ink'}>
								{state === 'free' ? 'Free' : label}
							</Text>
						</Pressable>
					);
				})}
			</View>
			{set.error ? <ErrorNote text={set.error.message} /> : null}
		</Card>
	);
};

export default AvailabilityCard;

const styles = StyleSheet.create({
	grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
	day: {
		width: 84,
		minHeight: size.touch,
		paddingVertical: space.xs,
		borderRadius: radius.md,
		borderCurve: 'continuous',
		borderWidth: StyleSheet.hairlineWidth,
		alignItems: 'center',
		justifyContent: 'center',
	},
});
