import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Glass from '@/ui/Glass';
import Text from '@/ui/Text';
import { radius, size, space } from '@/ui/theme';
import SideItem from '@/features/shell/SideItem';
import { COACH, TABS } from '@/features/shell/tabs';
import { useActiveTab } from '@/features/shell/useActiveTab';

const Sidebar = () => {
	const insets = useSafeAreaInsets();
	const active = useActiveTab();
	return (
		<View
			style={[styles.side, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md }]}
		>
			<Glass style={styles.panel}>
				<Text variant="heading">Coach</Text>
				<View style={styles.nav}>
					{TABS.map((tab) => (
						<SideItem key={tab.key} tab={tab} active={tab === active} />
					))}
				</View>
				<View style={styles.end}>
					<SideItem tab={COACH} active={active === COACH} button />
				</View>
			</Glass>
		</View>
	);
};

export default Sidebar;

const styles = StyleSheet.create({
	side: { width: size.sidebar, paddingHorizontal: space.md },
	panel: {
		flex: 1,
		gap: space.xl,
		paddingHorizontal: space.md,
		paddingTop: space.xl - space.xs,
		paddingBottom: space.md,
		borderRadius: radius.card,
	},
	nav: { gap: space.xs },
	end: { flex: 1, justifyContent: 'flex-end' },
});
