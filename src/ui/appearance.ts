import { useSyncExternalStore } from 'react';
import { Platform, Appearance as SystemAppearance } from 'react-native';
import type { Appearance } from '@/ui/scheme';

let chosen: Appearance = 'system';

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const current = () => chosen;

export const setAppearance = (next: Appearance) => {
	chosen = next;
	if (Platform.OS !== 'web') {
		SystemAppearance.setColorScheme(next === 'system' ? 'unspecified' : next);
	}
	listeners.forEach((listener) => listener());
};

export const useAppearance = () => useSyncExternalStore(subscribe, current, current);
