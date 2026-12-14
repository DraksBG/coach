import { useSyncExternalStore } from 'react';
import { flagStore, type FlagStore } from '@/ui/flag';

export const reducedMotion = flagStore();

export const reducedTransparency = flagStore();

const useFlag = (store: FlagStore) => useSyncExternalStore(store.subscribe, store.read, store.read);

export const useReducedMotion = () => useFlag(reducedMotion);

export const useReducedTransparency = () => useFlag(reducedTransparency);
