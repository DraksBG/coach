import { Pressable, StyleSheet, View } from 'react-native';
import { feedback } from '@/ui/feedback';
import { dayNumber, longDay } from '@/ui/format';
import Text from '@/ui/Text';
import { radius, size, space, useTheme, type ColorName } from '@/ui/theme';

export type DayMark = { key: string; tone: ColorName; planned: boolean };

type DayCellProps = {
	date: string;
	marks: readonly DayMark[];
	selected: boolean;
	isToday: boolean;
	outside: boolean;
	onPress: () => void;
};

const SHOWN = 3;

const DayCell = ({ date, marks, selected, isToday, outside, onPress }: DayCellProps) => {
	const theme = useTheme();
	return (
		<Pressable
			accessibilityRole="button"
			aria-pressed={selected}
			accessibilityLabel={`${longDay(date)}, ${marks.length} ${marks.length === 1 ? 'session' : 'sessions'}`}
			onPress={onPress}
			style={({ pressed }) => [
				styles.cell,
				{
					borderColor: selected ? theme.accent : theme.clear,
					backgroundColor: selected ? theme.accentSoft : theme.clear,
				},
				pressed && feedback.pressed,
			]}
		>
			<Text variant={isToday ? 'strong' : 'body'} tone={isToday ? 'accent' : outside ? 'muted' : 'ink'}>
				{dayNumber(date)}
			</Text>
			<View style={styles.marks}>
				{marks.slice(0, SHOWN).map((mark) => (
					<View
						key={mark.key}
						style={[
							styles.mark,
							{
								borderColor: theme[mark.tone],
								backgroundColor: mark.planned ? theme.clear : theme[mark.tone],
							},
						]}
					/>
				))}
			</View>
		</Pressable>
	);
};

export default DayCell;

const styles = StyleSheet.create({
	cell: {
		flex: 1,
		minHeight: size.touch + space.sm,
		alignItems: 'center',
		justifyContent: 'center',
		gap: space.xs,
		borderWidth: 1,
		borderRadius: radius.md,
		borderCurve: 'continuous',
	},
	marks: { flexDirection: 'row', gap: space.xxs + 1, height: space.sm - space.xxs },
	mark: {
		width: space.sm - space.xxs,
		height: space.sm - space.xxs,
		borderRadius: radius.round,
		borderWidth: 1,
	},
});
