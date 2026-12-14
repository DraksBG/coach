export type Screen = { name: string; path: string; shows: string };

export const SCREENS: readonly Screen[] = [
	{ name: 'today', path: '/', shows: 'Readiness' },
	{ name: 'plan', path: '/plan', shows: 'Next two weeks' },
	{ name: 'analysis', path: '/analysis', shows: 'Training time' },
	{ name: 'goals', path: '/goals', shows: 'Plovdiv Half Marathon' },
	{ name: 'coach', path: '/coach', shows: 'Good morning' },
	{ name: 'session review', path: '/session/1000', shows: 'How did you feel?' },
	{ name: 'workout', path: '/workout/1', shows: 'Step 1 of 11' },
	{ name: 'strength log', path: '/strength', shows: 'Add a set' },
	{ name: 'settings', path: '/settings', shows: 'Sign out' },
	{ name: 'recovery', path: '/recovery', shows: 'Last night' },
];
