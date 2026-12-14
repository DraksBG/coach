const circle = (cx: number, cy: number, r: number) =>
	`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export const icons = {
	today: `${circle(12, 12, 4)}M12 2v3M12 19v3M2 12h3M19 12h3`,
	plan: 'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 10h18M8 3v4M16 3v4',
	analysis: 'M3 20h18M6 16v-5M11 16V6M16 16v-8M21 16v-3',
	goals: 'M5 21V4M5 4h11l-2 4 2 4H5',
	coach: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
	send: 'M12 19V5M6 11l6-6 6 6',
	back: 'M15 5l-7 7 7 7',
	next: 'M9 5l7 7-7 7',
	plus: 'M12 5v14M5 12h14',
	check: 'M5 12l5 5 9-10',
	close: 'M6 6l12 12M18 6L6 18',
	play: 'M8 5l11 7-11 7z',
	pause: 'M8 5v14M16 5v14',
	sound: 'M4 10v4h4l5 4V6l-5 4zM16.5 8.5a5 5 0 0 1 0 7',
	mute: 'M4 10v4h4l5 4V6l-5 4zM17 9.5l4 5M21 9.5l-4 5',
	mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
	strength: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',
	recovery: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
	sync: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4',
	settings: `M4 7h9M17 7h3M4 17h3M11 17h9${circle(15, 7, 2)}${circle(9, 17, 2)}`,
	camera: `M4 9a2 2 0 0 1 2-2h2l1.5-2h5L16 7h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z${circle(12, 13, 3.5)}`,
} as const;

export type IconName = keyof typeof icons;
