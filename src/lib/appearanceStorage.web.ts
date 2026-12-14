const KEY = 'appearance';

export const readAppearance = () => {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
};

export const writeAppearance = async (value: string) => {
	try {
		localStorage.setItem(KEY, value);
	} catch {
		return;
	}
};
