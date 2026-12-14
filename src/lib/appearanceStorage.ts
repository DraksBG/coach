import * as SecureStore from 'expo-secure-store';
import { keychainOptions } from '@/lib/keychain';

const KEY = 'appearance';

export const readAppearance = () => {
	try {
		return SecureStore.getItem(KEY, keychainOptions);
	} catch {
		return null;
	}
};

export const writeAppearance = (value: string) =>
	SecureStore.setItemAsync(KEY, value, keychainOptions).catch(() => undefined);
