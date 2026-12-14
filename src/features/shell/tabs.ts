import type { Href } from 'expo-router';
import type { IconName } from '@/ui/icons';

export type Tab = { key: string; title: string; icon: IconName; href: Href & string };

export const TABS: readonly Tab[] = [
	{ key: 'today', title: 'Today', icon: 'today', href: '/' },
	{ key: 'plan', title: 'Plan', icon: 'plan', href: '/plan' },
	{ key: 'recovery', title: 'Recovery', icon: 'recovery', href: '/recovery' },
	{ key: 'analysis', title: 'Analysis', icon: 'analysis', href: '/analysis' },
	{ key: 'goals', title: 'Goals', icon: 'goals', href: '/goals' },
];

export const COACH: Tab = { key: 'coach', title: 'Ask the coach', icon: 'coach', href: '/coach' };
