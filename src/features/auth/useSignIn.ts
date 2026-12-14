import type { Data } from '@/data/ports';
import { useDataMutation } from '@/features/session/useDataMutation';
import type { Mode } from '@/features/auth/modes';

type SignInInput = { mode: Mode; email: string; password: string };

const ACTIONS: Record<
	Mode,
	(data: Data, email: string, password: string) => Promise<{ needsConfirmation: boolean }>
> = {
	signIn: async (data, email, password) => {
		await data.auth.signIn(email, password);
		return { needsConfirmation: false };
	},
	signUp: (data, email, password) => data.auth.signUp(email, password),
};

export const useSignIn = () =>
	useDataMutation(
		(data, { mode, email, password }: SignInInput) => ACTIONS[mode](data, email.trim(), password),
		[],
	);
