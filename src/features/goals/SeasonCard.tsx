import { monthOf, shiftMonth } from '@core/calendar';
import { weeksUntil } from '@core/goal';
import { StyleSheet, View } from 'react-native';
import type { Goal } from '@/data/types';
import Card from '@/ui/Card';
import { fullDate, monthLabel } from '@/ui/format';
import Text from '@/ui/Text';
import { radius, space, useTheme } from '@/ui/theme';

type SeasonCardProps = {
	goals: readonly Goal[];
	day: string;
};

const MONTHS = 12;

const PRIORITY_WORDS = { A: 'main race', B: 'tune-up', C: 'for training' } as const;

const SeasonCard = ({ goals, day }: SeasonCardProps) => {
	const theme = useTheme();
	const ahead = goals
		.filter((goal) => !goal.done && goal.date >= day)
		.sort((a, b) => a.date.localeCompare(b.date));
	if (ahead.length < 2) {
		return null;
	}
	const months = Array.from({ length: MONTHS }, (_, index) => shiftMonth(monthOf(day), index));
	const tone = { A: theme.accent, B: theme.info, C: theme.muted } as const;
	return (
		<Card>
			<Text variant="heading">Season</Text>
			<View
				style={styles.strip}
				accessibilityRole="image"
				accessibilityLabel={`Next 12 months: ${ahead.map((goal) => `${goal.title} in ${monthLabel(monthOf(goal.date))}`).join(', ')}`}
			>
				{months.map((month) => (
					<View key={month} style={[styles.month, { borderColor: theme.line }]}>
						{ahead
							.filter((goal) => monthOf(goal.date) === month)
							.map((goal) => (
								<View key={goal.id} style={[styles.mark, { backgroundColor: tone[goal.priority] }]}>
									<Text variant="small" tone="onAccent">
										{goal.priority}
									</Text>
								</View>
							))}
						<Text variant="small" tone="muted">
							{monthLabel(month).slice(0, 1)}
						</Text>
					</View>
				))}
			</View>
			{ahead.map((goal) => (
				<Text key={goal.id}>
					{goal.priority}, {PRIORITY_WORDS[goal.priority]}: {goal.title}, {fullDate(goal.date)}, in{' '}
					{weeksUntil(day, goal.date)} weeks
				</Text>
			))}
			<Text tone="muted">The coach builds toward A races and trains through B and C races.</Text>
		</Card>
	);
};

export default SeasonCard;

const styles = StyleSheet.create({
	strip: { flexDirection: 'row', alignItems: 'flex-end' },
	month: {
		flex: 1,
		minHeight: 56,
		borderLeftWidth: StyleSheet.hairlineWidth,
		alignItems: 'center',
		justifyContent: 'flex-end',
		gap: space.xxs,
	},
	mark: { width: 20, height: 20, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center' },
});
