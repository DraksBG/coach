import { useIsMutating } from '@tanstack/react-query';
import { SYNCED } from '@/features/session/synced';
import { useDataMutation } from '@/features/session/useDataMutation';

const KEY = ['sync'] as const;

export const useSync = () => {
	const sync = useDataMutation((data) => data.sync.run(), SYNCED, KEY);
	const busy = useIsMutating({ mutationKey: KEY }) > 0;
	return { run: () => sync.mutate(), busy, error: sync.error };
};
