import { StyleSheet, View } from 'react-native';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import FollowUps from '@/features/coach/FollowUps';
import { SUGGESTIONS } from '@/features/coach/suggestions';

type StartersProps = {
	onAsk: (text: string) => void;
};

const Starters = ({ onAsk }: StartersProps) => (
	<View style={styles.starters}>
		<Text tone="muted">Ask about a session, your week or how fresh you are. English or Bulgarian.</Text>
		<FollowUps label="Questions to start with" asks={SUGGESTIONS} onAsk={onAsk} />
	</View>
);

export default Starters;

const styles = StyleSheet.create({
	starters: { gap: space.md },
});
