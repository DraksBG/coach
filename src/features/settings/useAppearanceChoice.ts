import { writeAppearance } from '@/lib/appearanceStorage';
import { setAppearance, useAppearance } from '@/ui/appearance';
import type { Appearance } from '@/ui/scheme';

export const useAppearanceChoice = () => {
	const value = useAppearance();
	const choose = (next: Appearance) => {
		setAppearance(next);
		void writeAppearance(next);
	};
	return { value, choose };
};
