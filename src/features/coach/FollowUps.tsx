import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import { space } from '@/ui/theme';

type FollowUpsProps = {
	label: string;
	asks: readonly string[];
	onAsk: (text: string) => void;
};

const FollowUps = ({ label, asks, onAsk }: FollowUpsProps) => (
	<View role="list" aria-label={label} style={styles.asks}>
		{asks.map((ask) => (
			<View key={ask} role="listitem" style={styles.ask}>
				<Button label={ask} variant="glass" onPress={() => onAsk(ask)} />
			</View>
		))}
	</View>
);

export default FollowUps;

const styles = StyleSheet.create({
	asks: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
	ask: { maxWidth: '100%' },
});
