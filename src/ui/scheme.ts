export type Scheme = 'light' | 'dark';

export type Appearance = 'system' | Scheme;

export const APPEARANCES: readonly Appearance[] = ['system', 'light', 'dark'];

export const appearanceOf = (saved: string | null): Appearance =>
	APPEARANCES.find((appearance) => appearance === saved) ?? 'system';

export const schemeOf = (appearance: Appearance, system: string | null | undefined): Scheme => {
	if (appearance !== 'system') {
		return appearance;
	}
	return system === 'dark' ? 'dark' : 'light';
};
