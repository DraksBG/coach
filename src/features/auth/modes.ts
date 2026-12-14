export type Mode = 'signIn' | 'signUp';

type ModeLook = {
	title: string;
	action: string;
	switchLabel: string;
	other: Mode;
	password: 'current-password' | 'new-password';
};

export const MODES: Record<Mode, ModeLook> = {
	signIn: {
		title: 'Sign in',
		action: 'Sign in',
		switchLabel: 'New here? Create an account',
		other: 'signUp',
		password: 'current-password',
	},
	signUp: {
		title: 'Create your account',
		action: 'Create account',
		switchLabel: 'Already have an account? Sign in',
		other: 'signIn',
		password: 'new-password',
	},
};
