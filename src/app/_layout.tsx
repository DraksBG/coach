import { QueryClientProvider } from '@tanstack/react-query';
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import DataProvider from '@/data/DataProvider';
import { demoData } from '@/data/demo';
import { supabaseData } from '@/data/supabase';
import ConfigProblemScreen from '@/features/session/ConfigProblemScreen';
import { watchAppFocus } from '@/lib/appFocus';
import { readAppearance } from '@/lib/appearanceStorage';
import { envProblem } from '@/lib/env';
import { queryClient } from '@/lib/queryClient';
import { setAppearance } from '@/ui/appearance';
import { appearanceOf } from '@/ui/scheme';
import SystemChrome from '@/ui/SystemChrome';
import { watchAccessibility } from '@/ui/watchAccessibility';

watchAppFocus();
watchAccessibility();
setAppearance(appearanceOf(readAppearance()));

const demo = process.env.EXPO_PUBLIC_DEMO === '1';

const RootLayout = () => (
	<SafeAreaProvider>
		<SystemChrome />
		{envProblem && !demo ? (
			<ConfigProblemScreen text={envProblem} />
		) : (
			<QueryClientProvider client={queryClient}>
				<DataProvider data={demo ? demoData : supabaseData}>
					<Slot />
				</DataProvider>
			</QueryClientProvider>
		)}
	</SafeAreaProvider>
);

export default RootLayout;
