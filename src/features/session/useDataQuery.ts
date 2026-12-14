import { useQuery, type QueryKey } from '@tanstack/react-query';
import { useData } from '@/data/DataProvider';
import type { Data } from '@/data/ports';

type Options = { enabled?: boolean; refetchMs?: number };

export const useDataQuery = <T>(
	queryKey: QueryKey,
	read: (data: Data) => Promise<T>,
	{ enabled = true, refetchMs }: Options = {},
) => {
	const data = useData();
	return useQuery({ queryKey, queryFn: () => read(data), enabled, refetchInterval: refetchMs });
};
