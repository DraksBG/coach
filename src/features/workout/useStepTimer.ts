import type { Step } from '@core/steps';
import { useEffect, useReducer } from 'react';
import { advance, startOf, type TimerAction, type TimerState } from '@/features/workout/timer';

const SECOND = 1000;

export const useStepTimer = (steps: readonly Step[], onStep: (text: string) => void) => {
	const [state, act] = useReducer(
		(current: TimerState, action: TimerAction) => advance(steps, current, action),
		steps,
		startOf,
	);
	const { running, index, done } = state;
	useEffect(() => {
		if (!running) {
			return;
		}
		const timer = setInterval(() => act('tick'), SECOND);
		return () => clearInterval(timer);
	}, [running]);
	const text = done ? 'Session done. Well done.' : steps[index]?.text;
	useEffect(() => {
		if (text && (running || done)) {
			onStep(text);
		}
	}, [text, running, done, onStep]);
	return { state, act, step: steps[index] ?? null, next: steps[index + 1] ?? null };
};
