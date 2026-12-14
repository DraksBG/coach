import type { PlanStatus } from '@core/plan';
import { monthOf } from '@core/calendar';
import { StyleSheet, View } from 'react-native';
import type { Activity, Planned } from '@/data/types';
import { weekdayLetters } from '@/ui/format';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import DayCell from '@/features/calendar/DayCell';
import { dayMarks } from '@/features/calendar/marks';

type MonthGridProps = {
	month: string;
	weeks: readonly (readonly string[])[];
	today: string;
	selected: string;
	activities: readonly Activity[];
	planned: readonly { session: Planned; status: PlanStatus }[];
	onSelect: (date: string) => void;
};

const MonthGrid = ({ month, weeks, today, selected, activities, planned, onSelect }: MonthGridProps) => (
	<View style={styles.grid}>
		<View style={styles.week}>
			{(weeks[0] ?? []).map((date) => (
				<View key={date} style={styles.head}>
					<Text variant="tiny" tone="muted">
						{weekdayLetters(date)}
					</Text>
				</View>
			))}
		</View>
		{weeks.map((week) => (
			<View key={week[0]} style={styles.week}>
				{week.map((date) => (
					<DayCell
						key={date}
						date={date}
						marks={dayMarks(date, activities, planned)}
						selected={date === selected}
						isToday={date === today}
						outside={monthOf(date) !== month}
						onPress={() => onSelect(date)}
					/>
				))}
			</View>
		))}
	</View>
);

export default MonthGrid;

const styles = StyleSheet.create({
	grid: { gap: space.xs, marginHorizontal: -space.lg },
	week: { flexDirection: 'row' },
	head: { flex: 1, alignItems: 'center' },
});
