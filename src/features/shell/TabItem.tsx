import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { feedback } from '@/ui/feedback';
import Icon from '@/ui/Icon';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';
import type { Tab } from '@/features/shell/tabs';

type TabItemProps = {
	tab: Tab;
	active: boolean;
};

const TabItem = ({ tab, active }: TabItemProps) => {
	const theme = useTheme();
	return (
		<Pressable
			accessibilityRole="tab"
			accessibilityLabel={tab.title}
			aria-selected={active}
			onPress={() => router.navigate(tab.href)}
			style={({ pressed }) => [
				styles.item,
				active && { backgroundColor: theme.glassPill },
				pressed && feedback.pressed,
			]}
		>
			<Icon name={tab.icon} color={active ? theme.accent : theme.muted} />
			<Text variant="tab" tone={active ? 'accent' : 'muted'}>
				{tab.title}
			</Text>
		</Pressable>
	);
};

export default TabItem;

const styles = StyleSheet.create({
	item: {
		flex: 1,
		minHeight: size.touch + space.sm,
		alignItems: 'center',
		justifyContent: 'center',
		gap: space.xxs,
		borderRadius: radius.round,
		borderCurve: 'continuous',
	},
});
