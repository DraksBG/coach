import type { Step } from '@core/steps';
import { StyleSheet, View } from 'react-native';
import Card from '@/ui/Card';
import { duration } from '@/ui/format';
import IconButton from '@/ui/IconButton';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import type { TimerAction, TimerState } from '@/features/workout/timer';

type LiveCardProps = {
	state: TimerState;
	step: Step | null;
	next: Step | null;
	count: number;
	sound: boolean;
	onAct: (action: TimerAction) => void;
	onSound: () => void;
};

const LiveCard = ({ state, step, next, count, sound, onAct, onSound }: LiveCardProps) => (
	<Card>
		<View style={styles.head}>
			<Text variant="small" tone="muted">
				{state.done ? 'Finished' : `Step ${state.index + 1} of ${count}`}
			</Text>
			<Text variant="small" tone="muted">
				Total {duration(state.elapsed)}
			</Text>
		</View>
		<Text variant="hero" tone={state.done ? 'ok' : 'ink'}>
			{state.done ? 'Done' : state.left === null ? '–:–' : duration(state.left)}
		</Text>
		<Text variant="heading">
			{state.done ? 'It shows in your sessions after the watch syncs.' : (step?.text ?? '')}
		</Text>
		{next && !state.done ? <Text tone="muted">Next: {next.text}</Text> : null}
		<View style={styles.controls}>
			<IconButton
				icon="back"
				label="Previous step"
				onPress={() => onAct('back')}
				disabled={state.index === 0}
			/>
			<IconButton
				icon={state.running ? 'pause' : 'play'}
				label={state.running ? 'Pause' : 'Start'}
				look="filled"
				onPress={() => onAct('toggle')}
				disabled={state.done}
			/>
			<IconButton icon="next" label="Next step" onPress={() => onAct('next')} disabled={state.done} />
			<View style={styles.spacer} />
			<IconButton
				icon={sound ? 'sound' : 'mute'}
				label={sound ? 'Turn voice cues off' : 'Turn voice cues on'}
				onPress={onSound}
			/>
		</View>
	</Card>
);

export default LiveCard;

const styles = StyleSheet.create({
	head: { flexDirection: 'row', justifyContent: 'space-between' },
	controls: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	spacer: { flex: 1 },
});
