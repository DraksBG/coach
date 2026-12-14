import { Pressable, StyleSheet, View } from 'react-native';
import { feedback } from '@/ui/feedback';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';

export type ChipsProps<K extends string> = {
	options: readonly { key: K; label: string }[];
	value: K;
	onChange: (key: K) => void;
	label: string;
};

const Chips = <K extends string>({ options, value, onChange, label }: ChipsProps<K>) => {
	const theme = useTheme();
	const chips = options.map((option) => {
		const active = option.key === value;
		const fill = active ? theme.accent : theme.raised;
		return (
			<Pressable
				key={option.key}
				accessibilityRole="radio"
				aria-checked={active}
				onPress={() => onChange(option.key)}
				style={({ pressed }) => [
					styles.chip,
					{ backgroundColor: fill, borderColor: active ? theme.accent : theme.raised },
					pressed && feedback.pressed,
				]}
			>
				<Text variant={active ? 'strong' : 'body'} tone={active ? 'onAccent' : 'ink'}>
					{option.label}
				</Text>
			</Pressable>
		);
	});
	return (
		<View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chips}>
			{chips}
		</View>
	);
};

export default Chips;

const styles = StyleSheet.create({
	chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
	chip: {
		minHeight: size.touch,
		minWidth: size.touch,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: space.lg,
		borderWidth: StyleSheet.hairlineWidth,
		borderRadius: radius.round,
		borderCurve: 'continuous',
	},
});
