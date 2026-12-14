import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Text from '@/ui/Text';
import { font, radius, size, space, useTheme } from '@/ui/theme';

type FieldProps = { label: string } & Pick<
	TextInputProps,
	| 'value'
	| 'onChangeText'
	| 'placeholder'
	| 'keyboardType'
	| 'secureTextEntry'
	| 'autoCapitalize'
	| 'autoComplete'
>;

const Field = ({ label, ...input }: FieldProps) => {
	const theme = useTheme();
	return (
		<View style={styles.field}>
			<Text variant="small" tone="muted">
				{label}
			</Text>
			<TextInput
				{...input}
				accessibilityLabel={label}
				placeholderTextColor={theme.muted}
				style={[styles.input, { color: theme.ink, backgroundColor: theme.raised, borderColor: theme.line }]}
			/>
		</View>
	);
};

export default Field;

const styles = StyleSheet.create({
	field: { gap: space.xs },
	input: {
		minHeight: size.touch,
		borderWidth: StyleSheet.hairlineWidth,
		borderRadius: radius.md,
		borderCurve: 'continuous',
		paddingHorizontal: space.md,
		paddingVertical: space.sm + space.xxs,
		fontSize: font.body,
	},
});
