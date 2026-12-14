import type { FlagStore } from '@/ui/flag';
import { reducedMotion, reducedTransparency } from '@/ui/useAccessibility';

const QUERIES: readonly [FlagStore, string][] = [
	[reducedMotion, '(prefers-reduced-motion: reduce)'],
	[reducedTransparency, '(prefers-reduced-transparency: reduce)'],
];

export const watchAccessibility = () => {
	for (const [store, query] of QUERIES) {
		const list = window.matchMedia(query);
		store.set(list.matches);
		list.addEventListener('change', (event) => store.set(event.matches));
	}
};
