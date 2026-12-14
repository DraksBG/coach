import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Glass from '@/ui/Glass';
import Text from '@/ui/Text';
import { radius, size, space } from '@/ui/theme';
import { useFade } from '@/ui/useFade';
import { usePresence } from '@/ui/usePresence';

type CompactTitleProps = {
	title: string;
	shown: boolean;
	top: number;
	onTop: () => void;
};

const CompactTitle = ({ title, shown, top, onTop }: CompactTitleProps) => {
	const { mounted, visible } = usePresence(shown);
	const opacity = useFade(visible);
	if (!mounted) {
		return null;
	}
	return (
		<View style={[styles.place, { top: top + space.xs }]}>
			<Glass floating interactive hidden={!visible} style={styles.capsule}>
				<Pressable
					testID="compact-title"
					accessibilityRole="button"
					accessibilityLabel={`${title}, scroll to the top`}
					onPress={onTop}
					style={styles.press}
				>
					<Animated.View style={{ opacity }}>
						<Text variant="strong" lines={1}>
							{title}
						</Text>
					</Animated.View>
				</Pressable>
			</Glass>
		</View>
	);
};

export default CompactTitle;

const styles = StyleSheet.create({
	place: { position: 'absolute', left: 0, right: 0, alignItems: 'center', pointerEvents: 'box-none' },
	capsule: { maxWidth: '70%', borderRadius: radius.round },
	press: { minHeight: size.touch, justifyContent: 'center', paddingHorizontal: space.lg },
});
