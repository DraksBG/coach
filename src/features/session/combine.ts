type Part<T> = {
	data: T | undefined;
	isPending: boolean;
	error: Error | null;
	refetch: () => Promise<unknown>;
};

type Values<Q> = { [K in keyof Q]: Q[K] extends Part<infer T> ? T : never };

export const combine = <Q extends readonly Part<unknown>[], R>(
	queries: readonly [...Q],
	merge: (...values: Values<Q>) => R,
) => {
	const values: unknown = queries.map((query) => query.data);
	const ready = (list: unknown): list is Values<Q> =>
		Array.isArray(list) && list.every((value) => value !== undefined);
	return {
		data: ready(values) ? merge(...values) : undefined,
		isPending: queries.some((query) => query.isPending),
		error: queries.find((query) => query.error && query.data === undefined)?.error ?? null,
		refetch: () => Promise.all(queries.map((query) => query.refetch())),
	};
};
