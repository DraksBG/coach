import { useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { past } from '@/ui/scrollEdge';

export const useScrollEdge = (scrimEdge: number, titleEdge: number) => {
	const [state, setState] = useState({ scrim: false, title: false });
	const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
		const offset = event.nativeEvent.contentOffset.y;
		const next = { scrim: past(offset, scrimEdge), title: past(offset, titleEdge) };
		setState((now) => (now.scrim === next.scrim && now.title === next.title ? now : next));
	};
	return { ...state, onScroll };
};
