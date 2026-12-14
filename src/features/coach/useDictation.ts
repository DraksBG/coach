import { useRef, useState } from 'react';
import { canDictate, dictate } from '@/lib/dictate';

export const useDictation = (onText: (text: string) => void) => {
	const [listening, setListening] = useState(false);
	const stop = useRef<(() => void) | null>(null);
	const toggle = () => {
		if (listening) {
			stop.current?.();
			return;
		}
		setListening(true);
		stop.current = dictate(onText, () => setListening(false));
	};
	return { available: canDictate(), listening, toggle };
};
