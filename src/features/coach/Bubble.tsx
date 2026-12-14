import { splitReply } from '@core/coach/reply';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { speak } from '@/lib/speak';
import Button from '@/ui/Button';
import Text from '@/ui/Text';
import { radius, space, useTheme } from '@/ui/theme';
import ChatChart from '@/features/coach/ChatChart';
import FollowUps from '@/features/coach/FollowUps';

type BubbleProps = {
	text: string;
	mine: boolean;
	onAsk?: (text: string) => void;
	onLayout?: (event: LayoutChangeEvent) => void;
};

const Bubble = ({ text, mine, onAsk, onLayout }: BubbleProps) => {
	const theme = useTheme();
	if (mine) {
		return (
			<View style={[styles.mine, { backgroundColor: theme.raised }]}>
				<Text>{text}</Text>
			</View>
		);
	}
	const { text: words, charts, asks } = splitReply(text);
	return (
		<View style={styles.coach} onLayout={onLayout}>
			<Text>{words}</Text>
			{charts.map((chart) => (
				<ChatChart key={`${chart.title}${chart.labels.length}`} chart={chart} />
			))}
			<View style={styles.listen}>
				<Button label="Listen" variant="quiet" onPress={() => speak(words)} />
			</View>
			{onAsk && asks.length ? <FollowUps label="Follow-up questions" asks={asks} onAsk={onAsk} /> : null}
		</View>
	);
};

export default Bubble;

const styles = StyleSheet.create({
	mine: {
		alignSelf: 'flex-end',
		maxWidth: '82%',
		borderRadius: radius.card,
		borderCurve: 'continuous',
		paddingVertical: space.md,
		paddingHorizontal: space.lg,
	},
	coach: { alignSelf: 'stretch', maxWidth: '100%', gap: space.sm },
	listen: { alignSelf: 'flex-start' },
});
