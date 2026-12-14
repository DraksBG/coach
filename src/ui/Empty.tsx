import { StyleSheet, View } from 'react-native';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type EmptyProps = {
	text: string;
};

const Empty = ({ text }: EmptyProps) => (
	<View style={styles.empty}>
		<Text tone="muted">{text}</Text>
	</View>
);

export default Empty;

const styles = StyleSheet.create({
	empty: { paddingVertical: space.sm },
});
