import { focusManager } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';
import { envProblem } from '@/lib/env';
import { supabase } from '@/lib/supabase';

const refreshAuth = (active: boolean) => {
	if (active) {
		supabase().auth.startAutoRefresh();
		return;
	}
	supabase().auth.stopAutoRefresh();
};

export const watchAppFocus = () => {
	if (Platform.OS === 'web' || envProblem) {
		return;
	}
	focusManager.setEventListener((setFocused) => {
		const subscription = AppState.addEventListener('change', (state) => {
			setFocused(state === 'active');
			refreshAuth(state === 'active');
		});
		return () => subscription.remove();
	});
};
