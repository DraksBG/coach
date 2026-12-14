import { Platform, Share } from 'react-native';

export type Shared = 'shared' | 'copied';

export const shareText = async (text: string): Promise<Shared> => {
	if (Platform.OS !== 'web') {
		await Share.share({ message: text });
		return 'shared';
	}
	if (typeof navigator.share === 'function') {
		await navigator.share({ text });
		return 'shared';
	}
	await navigator.clipboard.writeText(text);
	return 'copied';
};
