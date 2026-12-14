import { createContext, useContext, useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import type { ColorName } from '@/ui/palette';
import type { LargeTitle } from '@/ui/scrollEdge';

export const ChromeInset = createContext(0);

export const useChromeInset = () => useContext(ChromeInset);

export const ScreenTitle = createContext<(title: LargeTitle) => void>(() => undefined);

export const useScreenTitle = (text: string) => {
	const setTitle = useContext(ScreenTitle);
	const [bottom, setBottom] = useState(0);
	useEffect(() => setTitle({ text, bottom }), [setTitle, text, bottom]);
	return (event: LayoutChangeEvent) =>
		setBottom(event.nativeEvent.layout.y + event.nativeEvent.layout.height);
};

export const SharedField = createContext<((tone: ColorName | null) => void) | null>(null);

export const useSharedField = (tone: ColorName | null) => {
	const paint = useContext(SharedField);
	useEffect(() => paint?.(tone), [paint, tone]);
	return paint !== null;
};
