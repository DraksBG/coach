import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

const serverMessage = async (error: Error) => {
	if (!(error instanceof FunctionsHttpError)) {
		return error.message;
	}
	const body: { error?: string } = await error.context.json().catch(() => ({}));
	return body.error ?? error.message;
};

export const invoke = async <T = void>(name: string, body: object): Promise<T> => {
	const { data, error } = await supabase().functions.invoke(name, { body });
	if (error) {
		throw new Error(await serverMessage(error));
	}
	return data as T;
};
