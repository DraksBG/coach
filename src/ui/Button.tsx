import { Pressable, StyleSheet } from 'react-native';
import Glass from '@/ui/Glass';
import Text from '@/ui/Text';
import { radius, size, space, useTheme, type ColorName } from '@/ui/theme';
import { feedback } from '@/ui/feedback';

type ButtonVariant = 'primary' | 'plain' | 'quiet' | 'danger' | 'glass';

type ButtonProps = {
	label: string;
	onPress: () => void;
	variant?: ButtonVariant;
	disabled?: boolean;
};

type Look = { fill: ColorName; border: ColorName; text: ColorName; glass: boolean };

const looks: Record<ButtonVariant, Look> = {
	primary: { fill: 'accent', border: 'accent', text: 'onAccent', glass: false },
	plain: { fill: 'raised', border: 'clear', text: 'ink', glass: false },
	quiet: { fill: 'clear', border: 'clear', text: 'accent', glass: false },
	danger: { fill: 'raised', border: 'clear', text: 'over', glass: false },
	glass: { fill: 'clear', border: 'clear', text: 'ink', glass: true },
};

const Button = ({ label, onPress, variant = 'plain', disabled }: ButtonProps) => {
	const theme = useTheme();
	const look = looks[variant];
	const button = (
		<Pressable
			accessibilityRole="button"
			aria-disabled={disabled}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) => [
				styles.button,
				variant === 'quiet' && styles.quiet,
				{ backgroundColor: theme[look.fill], borderColor: theme[look.border] },
				pressed && feedback.pressed,
				disabled && feedback.disabled,
			]}
		>
			<Text variant="strong" tone={look.text}>
				{label}
			</Text>
		</Pressable>
	);
	return look.glass ? (
		<Glass interactive style={styles.round}>
			{button}
		</Glass>
	) : (
		button
	);
};

export default Button;

const styles = StyleSheet.create({
	button: {
		minHeight: size.touch + space.xs,
		alignItems: 'center',
		justifyContent: 'center',
		borderWidth: StyleSheet.hairlineWidth,
		borderRadius: radius.round,
		borderCurve: 'continuous',
		paddingHorizontal: space.lg,
		paddingVertical: space.sm,
	},
	quiet: { paddingHorizontal: space.sm },
	round: { borderRadius: radius.round },
});
