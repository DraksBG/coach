import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { feedback } from '@/ui/feedback';
import Glass from '@/ui/Glass';
import Icon from '@/ui/Icon';
import { radius, size, useTheme } from '@/ui/theme';
import { COACH } from '@/features/shell/tabs';
import { useActiveTab } from '@/features/shell/useActiveTab';

const CoachButton = () => {
	const theme = useTheme();
	const current = useActiveTab() === COACH;
	return (
		<Glass floating interactive tint={current ? undefined : theme.accent} style={styles.round}>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={COACH.title}
				aria-current={current ? 'page' : undefined}
				onPress={() => router.navigate(COACH.href)}
				style={({ pressed }) => [
					styles.button,
					current && { backgroundColor: theme.glassPill },
					pressed && feedback.pressed,
				]}
			>
				<Icon name={COACH.icon} color={current ? theme.accent : theme.onAccent} />
			</Pressable>
		</Glass>
	);
};

export default CoachButton;

const styles = StyleSheet.create({
	round: { alignSelf: 'stretch', aspectRatio: 1, minWidth: size.bar, borderRadius: radius.round },
	button: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.round },
});
