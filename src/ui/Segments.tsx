import { Pressable, StyleSheet, View } from 'react-native';
import type { ChipsProps } from '@/ui/Chips';
import { feedback } from '@/ui/feedback';
import Glass from '@/ui/Glass';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';

const Segments = <K extends string>({ options, value, onChange, label }: ChipsProps<K>) => {
	const theme = useTheme();
	return (
		<Glass interactive style={styles.track}>
			<View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
				{options.map((option) => {
					const active = option.key === value;
					return (
						<Pressable
							key={option.key}
							accessibilityRole="radio"
							aria-checked={active}
							onPress={() => onChange(option.key)}
							style={({ pressed }) => [
								styles.segment,
								active && { backgroundColor: theme.glassPill },
								pressed && feedback.pressed,
							]}
						>
							<Text variant={active ? 'strong' : 'body'} tone={active ? 'accent' : 'ink'} lines={1}>
								{option.label}
							</Text>
						</Pressable>
					);
				})}
			</View>
		</Glass>
	);
};

export default Segments;

const styles = StyleSheet.create({
	track: { width: '100%', maxWidth: size.dialog, borderRadius: radius.round },
	row: { flexDirection: 'row', padding: space.xs },
	segment: {
		flex: 1,
		minWidth: 0,
		minHeight: size.touch,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: space.xs,
		borderRadius: radius.round,
		borderCurve: 'continuous',
	},
});
