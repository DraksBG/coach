import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useData } from '@/data/DataProvider';
import { keys } from '@/data/keys';
import type { Session } from '@/data/types';

export const useAuthSync = () => {
	const data = useData();
	const client = useQueryClient();
	useEffect(
		() =>
			data.auth.onChange((session) => {
				const before = client.getQueryData<Session | null>(keys.session);
				client.setQueryData(keys.session, session);
				if (before?.userId !== session?.userId) {
					client.resetQueries({ predicate: (query) => query.queryKey[0] !== keys.session[0] });
				}
			}),
		[data, client],
	);
};
