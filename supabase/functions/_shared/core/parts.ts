export type SessionPart = { splitType: string; noOfSplits?: number; distance?: number; duration?: number };

export type PartRow = { key: string; label: string; count: number; metres: number; seconds: number };

const LABELS: readonly (readonly [string, string])[] = [
	['INTERVAL_WARMUP', 'Warm-up'],
	['INTERVAL_ACTIVE', 'Work'],
	['INTERVAL_RECOVERY', 'Recovery'],
	['INTERVAL_REST', 'Rest'],
	['INTERVAL_COOLDOWN', 'Cool-down'],
	['RWD_RUN', 'Running'],
	['RWD_WALK', 'Walking'],
	['RWD_STAND', 'Standing'],
];

const INTERVAL = 'INTERVAL_';

export const partRows = (parts: readonly SessionPart[]): PartRow[] => {
	const structured = parts.some((part) => part.splitType.startsWith(INTERVAL));
	return LABELS.flatMap(([key, label]) => {
		const part = parts.find((row) => row.splitType === key);
		const seconds = Math.round(part?.duration ?? 0);
		return !part || seconds <= 0 || structured !== key.startsWith(INTERVAL)
			? []
			: [{ key, label, count: part.noOfSplits ?? 1, metres: Math.round(part.distance ?? 0), seconds }];
	});
};
