import { StyleSheet, View } from 'react-native';
import Text from '@/ui/Text';
import { font } from '@/ui/theme';

type ReadoutProps = {
	text: string | null;
	hint: string;
};

const Readout = ({ text, hint }: ReadoutProps) => (
	<View style={styles.row} accessibilityLiveRegion="polite">
		<Text variant="small" tone={text ? 'ink' : 'muted'}>
			{text ?? hint}
		</Text>
	</View>
);

export default Readout;

const styles = StyleSheet.create({
	row: { minHeight: font.small + 5 },
});
