import type { Step } from '@core/steps';

export type TimerState = {
	index: number;
	left: number | null;
	running: boolean;
	elapsed: number;
	done: boolean;
};

export type TimerAction = 'tick' | 'next' | 'back' | 'toggle';

export const startOf = (steps: readonly Step[]): TimerState => ({
	index: 0,
	left: steps[0]?.seconds ?? null,
	running: false,
	elapsed: 0,
	done: steps.length === 0,
});

const goTo = (steps: readonly Step[], state: TimerState, index: number): TimerState => {
	if (index >= steps.length) {
		return { ...state, left: null, running: false, done: true };
	}
	const at = Math.max(index, 0);
	return { ...state, index: at, left: steps[at]?.seconds ?? null, done: false };
};

const tick = (steps: readonly Step[], state: TimerState): TimerState => {
	if (!state.running) {
		return state;
	}
	const moved = { ...state, elapsed: state.elapsed + 1 };
	if (state.left === null) {
		return moved;
	}
	return state.left <= 1 ? goTo(steps, moved, state.index + 1) : { ...moved, left: state.left - 1 };
};

const MOVES: Record<TimerAction, (steps: readonly Step[], state: TimerState) => TimerState> = {
	tick,
	next: (steps, state) => goTo(steps, state, state.index + 1),
	back: (steps, state) => goTo(steps, state, state.index - 1),
	toggle: (_steps, state) => (state.done ? state : { ...state, running: !state.running }),
};

export const advance = (steps: readonly Step[], state: TimerState, action: TimerAction): TimerState =>
	MOVES[action](steps, state);
