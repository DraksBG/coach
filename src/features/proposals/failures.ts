import type { AcceptAllResult } from '@/data/types';

const head = (count: number) =>
	count === 1 ? '1 change could not be applied:' : `${count} changes could not be applied:`;

export const failureNote = (result: AcceptAllResult | undefined): string | null =>
	result?.failed.length
		? [
				head(result.failed.length),
				...result.failed.map((failure) => `${failure.title}. ${failure.problem}`),
			].join('\n')
		: null;
