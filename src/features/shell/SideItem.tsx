import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { feedback } from '@/ui/feedback';
import Icon from '@/ui/Icon';
import Text from '@/ui/Text';
import { radius, size, space, useTheme } from '@/ui/theme';
import type { Tab } from '@/features/shell/tabs';

type SideItemProps = {
	tab: Tab;
	active: boolean;
	button?: boolean;
};

const SideItem = ({ tab, active, button = false }: SideItemProps) => {
	const theme = useTheme();
	return (
		<Pressable
			accessibilityRole={button ? 'button' : 'link'}
			accessibilityLabel={tab.title}
			aria-current={active ? 'page' : undefined}
			onPress={() => router.navigate(tab.href)}
			style={({ pressed }) => [
				styles.item,
				active && { backgroundColor: theme.accentSoft },
				pressed && feedback.pressed,
			]}
		>
			<Icon name={tab.icon} size={size.iconSmall} color={active ? theme.accent : theme.muted} />
			<Text variant={active ? 'strong' : 'body'} tone={active ? 'accent' : 'muted'}>
				{tab.title}
			</Text>
		</Pressable>
	);
};

export default SideItem;

const styles = StyleSheet.create({
	item: {
		minHeight: size.touch,
		flexDirection: 'row',
		alignItems: 'center',
		gap: space.md,
		paddingHorizontal: space.md,
		borderRadius: radius.md,
		borderCurve: 'continuous',
	},
});
