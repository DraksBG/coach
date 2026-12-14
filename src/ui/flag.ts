export const flagStore = () => {
	let value = false;
	const listeners = new Set<() => void>();
	return {
		read: () => value,
		set: (next: boolean) => {
			if (next === value) {
				return;
			}
			value = next;
			listeners.forEach((listener) => listener());
		},
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
};

export type FlagStore = ReturnType<typeof flagStore>;
