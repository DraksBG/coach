import { Platform } from 'react-native';
import { keychain } from '@/lib/keychain';

export const authStorage = Platform.OS === 'web' ? undefined : keychain;
