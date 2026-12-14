import { sessionSteps } from '@core/steps';
import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { useState } from 'react';
import type { Planned } from '@/data/types';
import { hush, speak } from '@/lib/speak';
import Button from '@/ui/Button';
import Text from '@/ui/Text';
import LiveCard from '@/features/workout/LiveCard';
import ManageCard from '@/features/workout/ManageCard';
import StepList from '@/features/workout/StepList';
import { useStepTimer } from '@/features/workout/useStepTimer';

type FollowProps = {
	session: Planned;
};

const Follow = ({ session }: FollowProps) => {
	useKeepAwake();
	const [sound, setSound] = useState(true);
	const steps = sessionSteps(session.details || session.title);
	const timer = useStepTimer(steps, (text) => (sound ? speak(text) : undefined));
	const toggleSound = () => {
		hush();
		setSound(!sound);
	};
	return (
		<>
			<LiveCard
				state={timer.state}
				step={timer.step}
				next={timer.next}
				count={steps.length}
				sound={sound}
				onAct={timer.act}
				onSound={toggleSound}
			/>
			<Text variant="small" tone="muted">
				Timing and voice cues run on the phone. Pace and heart rate stay on your watch, which records the
				session.
			</Text>
			<StepList steps={steps} current={timer.state.index} done={timer.state.done} />
			{session.source === 'coach' ? <ManageCard session={session} /> : null}
			{session.sport === 'strength' ? (
				<Button label="Log your sets" onPress={() => router.navigate('/strength')} />
			) : null}
		</>
	);
};

export default Follow;
