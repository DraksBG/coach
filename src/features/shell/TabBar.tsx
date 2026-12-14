import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Glass from '@/ui/Glass';
import { radius, size, space } from '@/ui/theme';
import CoachButton from '@/features/shell/CoachButton';
import TabItem from '@/features/shell/TabItem';
import { TABS } from '@/features/shell/tabs';
import { useActiveTab } from '@/features/shell/useActiveTab';

type TabBarProps = {
	onHeight: (height: number) => void;
};

const TabBar = ({ onHeight }: TabBarProps) => {
	const insets = useSafeAreaInsets();
	const active = useActiveTab();
	return (
		<View
			testID="float-tabs"
			onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
			style={[styles.dock, { paddingBottom: Math.max(insets.bottom, space.md) }]}
		>
			<Glass floating interactive style={styles.bar}>
				<View accessibilityRole="tablist" style={styles.tabs}>
					{TABS.map((tab) => (
						<TabItem key={tab.key} tab={tab} active={tab === active} />
					))}
				</View>
			</Glass>
			<CoachButton />
		</View>
	);
};

export default TabBar;

const styles = StyleSheet.create({
	dock: {
		position: 'absolute',
		left: 0,
		right: 0,
		bottom: 0,
		flexDirection: 'row',
		gap: space.sm,
		paddingHorizontal: space.lg,
		pointerEvents: 'box-none',
	},
	bar: { flex: 1, borderRadius: radius.round },
	tabs: { flexDirection: 'row', minHeight: size.bar, padding: space.xs },
});
