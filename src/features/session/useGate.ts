import { useSession } from '@/features/session/useSession';

export type GateState = 'signed-out' | 'ready';

export const useGate = () => {
	const session = useSession();
	if (session.error && session.data === undefined) {
		return { status: 'error', error: session.error.message, retry: () => session.refetch() } as const;
	}
	if (session.isPending) {
		return { status: 'loading' } as const;
	}
	return { status: session.data ? 'ready' : 'signed-out' } as const;
};
