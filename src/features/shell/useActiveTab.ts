import { usePathname } from 'expo-router';
import { COACH, TABS } from '@/features/shell/tabs';

export const useActiveTab = () => {
	const pathname = usePathname();
	return [...TABS, COACH].find((tab) => tab.href === pathname);
};
