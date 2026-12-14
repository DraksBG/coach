import { Pressable, StyleSheet } from 'react-native';
import { feedback } from '@/ui/feedback';
import Glass from '@/ui/Glass';
import Icon from '@/ui/Icon';
import type { IconName } from '@/ui/icons';
import { radius, size, useTheme, type ColorName } from '@/ui/theme';

type IconLook = 'plain' | 'filled' | 'glass';

type IconButtonProps = {
	icon: IconName;
	label: string;
	onPress: () => void;
	look?: IconLook;
	disabled?: boolean;
};

const LOOKS: Record<IconLook, { fill: ColorName; icon: ColorName; glass: boolean }> = {
	plain: { fill: 'raised', icon: 'ink', glass: false },
	filled: { fill: 'accent', icon: 'onAccent', glass: false },
	glass: { fill: 'clear', icon: 'ink', glass: true },
};

const IconButton = ({ icon, label, onPress, look = 'plain', disabled }: IconButtonProps) => {
	const theme = useTheme();
	const tone = LOOKS[look];
	const button = (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={label}
			aria-disabled={disabled}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) => [
				styles.button,
				{ backgroundColor: theme[tone.fill], borderColor: theme[tone.fill] },
				pressed && feedback.pressed,
				disabled && feedback.disabled,
			]}
		>
			<Icon name={icon} color={theme[tone.icon]} />
		</Pressable>
	);
	return tone.glass ? (
		<Glass interactive style={styles.round}>
			{button}
		</Glass>
	) : (
		button
	);
};

export default IconButton;

const styles = StyleSheet.create({
	button: {
		width: size.touch,
		height: size.touch,
		alignItems: 'center',
		justifyContent: 'center',
		borderWidth: StyleSheet.hairlineWidth,
		borderRadius: radius.round,
	},
	round: { borderRadius: radius.round },
});
