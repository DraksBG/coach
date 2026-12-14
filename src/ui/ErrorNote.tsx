import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';

type ErrorNoteProps = {
	text: string;
	onRetry?: () => void;
};

const ErrorNote = ({ text, onRetry }: ErrorNoteProps) => {
	const theme = useTheme();
	return (
		<View
			accessibilityRole="alert"
			style={[styles.note, { backgroundColor: theme.surface, borderLeftColor: theme.over }]}
		>
			<Text variant="small">{text}</Text>
			{onRetry ? <Button variant="quiet" label="Try again" onPress={onRetry} /> : null}
		</View>
	);
};

export default ErrorNote;

const styles = StyleSheet.create({
	note: {
		borderLeftWidth: size.rule,
		borderTopRightRadius: radius.md,
		borderBottomRightRadius: radius.md,
		borderCurve: 'continuous',
		paddingVertical: space.sm,
		paddingHorizontal: space.md,
		gap: space.xs + space.xxs,
		alignItems: 'flex-start',
	},
});
