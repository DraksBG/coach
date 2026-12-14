import { useEffect, useState } from 'react';
import { duration } from '@/ui/theme';
import { useReducedMotion } from '@/ui/useAccessibility';

export const usePresence = (shown: boolean) => {
	const still = useReducedMotion();
	const [settled, setSettled] = useState(shown);
	useEffect(() => {
		if (shown) {
			const frame = requestAnimationFrame(() => setSettled(true));
			return () => cancelAnimationFrame(frame);
		}
		const timer = setTimeout(() => setSettled(false), duration.fade);
		return () => clearTimeout(timer);
	}, [shown]);
	return still
		? { mounted: shown, visible: shown }
		: { mounted: shown || settled, visible: shown && settled };
};
