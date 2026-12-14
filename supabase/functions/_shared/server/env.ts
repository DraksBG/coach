import { fail } from './http.ts';

export const env = (name: string): string => Deno.env.get(name) || fail(500, `The server is missing ${name}`);
