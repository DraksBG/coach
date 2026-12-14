import { useState } from 'react';
import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import { scrubIndex, type ScrubKind } from '@/ui/chart';

export const useScrub = (count: number, kind: ScrubKind) => {
	const [width, setWidth] = useState(0);
	const [picked, setPicked] = useState<number | null>(null);
	const pick = (event: GestureResponderEvent) =>
		setPicked(scrubIndex(event.nativeEvent.locationX, width, count, kind));
	return {
		width,
		index: picked !== null && picked < count ? picked : null,
		onLayout: (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width),
		touch: { onStartShouldSetResponder: () => true, onResponderGrant: pick, onResponderMove: pick },
	};
};
