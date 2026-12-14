import { StyleSheet, View } from 'react-native';
import { radius, space } from '@/ui/theme';

type SegmentBarProps = {
	segments: readonly { key: string; share: number; color: string }[];
	label: string;
};

const SegmentBar = ({ segments, label }: SegmentBarProps) => (
	<View accessibilityRole="image" accessibilityLabel={label} style={styles.bar}>
		{segments
			.filter((segment) => segment.share > 0)
			.map((segment) => (
				<View key={segment.key} style={{ flex: segment.share, backgroundColor: segment.color }} />
			))}
	</View>
);

export default SegmentBar;

const styles = StyleSheet.create({
	bar: {
		flexDirection: 'row',
		height: space.md,
		borderRadius: radius.bar,
		overflow: 'hidden',
		gap: space.xxs,
	},
});
