import { useEffect, useState } from 'react';
import { Animated, Platform } from 'react-native';
import { duration } from '@/ui/theme';
import { useReducedMotion } from '@/ui/useAccessibility';

export const useFade = (shown: boolean) => {
	const still = useReducedMotion();
	const [opacity] = useState(() => new Animated.Value(shown ? 1 : 0));
	useEffect(() => {
		const toValue = shown ? 1 : 0;
		if (still) {
			opacity.setValue(toValue);
			return;
		}
		const fade = Animated.timing(opacity, {
			toValue,
			duration: duration.fade,
			useNativeDriver: Platform.OS !== 'web',
		});
		fade.start();
		return () => fade.stop();
	}, [opacity, shown, still]);
	return still ? Number(shown) : opacity;
};
