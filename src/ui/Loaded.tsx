import type { ReactNode } from 'react';
import { errorText } from '@/ui/errorText';
import ErrorNote from '@/ui/ErrorNote';
import Loading from '@/ui/Loading';

type LoadedProps<T> = {
	query: { data: T | undefined; isPending: boolean; error: unknown; refetch: () => unknown };
	children: (data: T) => ReactNode;
};

const Loaded = <T,>({ query, children }: LoadedProps<T>) => {
	if (query.data !== undefined) {
		return children(query.data);
	}
	if (query.error) {
		return (
			<ErrorNote text={errorText(query.error, 'Something went wrong.')} onRetry={() => query.refetch()} />
		);
	}
	return <Loading />;
};

export default Loaded;
