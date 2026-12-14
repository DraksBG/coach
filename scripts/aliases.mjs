import { registerHooks } from 'node:module';

const ROOTS = [
	['@core/', new URL('../supabase/functions/_shared/core/', import.meta.url)],
	['@/', new URL('../src/', import.meta.url)],
];

const target = (specifier) => {
	const match = ROOTS.find(([prefix]) => specifier.startsWith(prefix));
	if (!match) {
		return specifier;
	}
	const path = specifier.slice(match[0].length);
	return new URL(path.endsWith('.ts') ? path : `${path}.ts`, match[1]).href;
};

registerHooks({ resolve: (specifier, context, next) => next(target(specifier), context) });
