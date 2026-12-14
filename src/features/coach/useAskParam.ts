import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';

export const useAskParam = (ask: (text: string) => void) => {
	const { ask: text } = useLocalSearchParams<{ ask?: string }>();
	const sent = useRef<string | null>(null);
	useEffect(() => {
		if (text && sent.current !== text) {
			sent.current = text;
			router.setParams({ ask: undefined });
			ask(text);
		}
	}, [text, ask]);
};
