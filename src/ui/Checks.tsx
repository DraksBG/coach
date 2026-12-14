import { Pressable, StyleSheet, View } from 'react-native';
import { feedback } from '@/ui/feedback';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';

type ChecksProps<K extends string> = {
	options: readonly { key: K; label: string }[];
	values: readonly string[];
	onToggle: (key: K, on: boolean) => void;
	label: string;
};

const Checks = <K extends string>({ options, values, onToggle, label }: ChecksProps<K>) => {
	const theme = useTheme();
	return (
		<View accessibilityRole="none" role="group" accessibilityLabel={label} style={styles.checks}>
			{options.map((option) => {
				const on = values.includes(option.key);
				return (
					<Pressable
						key={option.key}
						accessibilityRole="checkbox"
						aria-checked={on}
						onPress={() => onToggle(option.key, !on)}
						style={({ pressed }) => [
							styles.check,
							{
								backgroundColor: on ? theme.accent : theme.raised,
								borderColor: on ? theme.accent : theme.raised,
							},
							pressed && feedback.pressed,
						]}
					>
						<Text variant={on ? 'strong' : 'body'} tone={on ? 'onAccent' : 'ink'}>
							{option.label}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
};

export default Checks;

const styles = StyleSheet.create({
	checks: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
	check: {
		minHeight: size.touch,
		minWidth: size.touch,
		paddingHorizontal: space.md,
		borderRadius: radius.round,
		borderCurve: 'continuous',
		borderWidth: StyleSheet.hairlineWidth,
		alignItems: 'center',
		justifyContent: 'center',
	},
});
