import { toCamel } from '@/data/supabase/caseKeys';

type Outcome = { error: { message: string } | null };

type Result = Outcome & { data: unknown };

export const done = ({ error }: Outcome) => {
	if (error) {
		throw new Error(error.message);
	}
};

export const unwrap = <R extends Result>(result: R): R['data'] => {
	done(result);
	return result.data;
};

export const rows = <T>(result: Result): T[] => (unwrap(result) as object[]).map((row) => toCamel<T>(row));

const PAGE = 1000;

export const allRows = async <T>(page: (from: number, to: number) => PromiseLike<Result>): Promise<T[]> => {
	const all: T[] = [];
	for (let from = 0; ; from += PAGE) {
		const part = rows<T>(await page(from, from + PAGE - 1));
		all.push(...part);
		if (part.length < PAGE) {
			return all;
		}
	}
};

export const first = <T>(result: Result): T | null => rows<T>(result)[0] ?? null;
