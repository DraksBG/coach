import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import type { Scheme } from '@/ui/scheme';
import { useScheme, useTheme } from '@/ui/theme';

const BAR_STYLE = { dark: 'light', light: 'dark' } as const;

const paintPage = (scheme: Scheme, color: string) => {
	if (Platform.OS !== 'web' || typeof document === 'undefined') {
		return;
	}
	document.documentElement.style.colorScheme = scheme;
	document.documentElement.style.backgroundColor = color;
	document.body.style.backgroundColor = color;
};

const SystemChrome = () => {
	const scheme = useScheme();
	const theme = useTheme();
	useEffect(() => paintPage(scheme, theme.bg), [scheme, theme.bg]);
	return <StatusBar style={BAR_STYLE[scheme]} />;
};

export default SystemChrome;
