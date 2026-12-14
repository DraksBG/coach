import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useData } from '@/data/DataProvider';
import type { Data } from '@/data/ports';

export const useDataMutation = <V, R = void>(
	write: (data: Data, vars: V) => Promise<R>,
	invalidates: readonly QueryKey[],
	mutationKey?: QueryKey,
) => {
	const data = useData();
	const client = useQueryClient();
	return useMutation({
		mutationKey,
		mutationFn: (vars: V) => write(data, vars),
		onSettled: () => Promise.all(invalidates.map((queryKey) => client.invalidateQueries({ queryKey }))),
	});
};
