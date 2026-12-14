export type BestEffort = { metres: number; seconds: number };

const FATIGUE_EXPONENT = 1.06;

export const predictTime = (effort: BestEffort, metres: number): number =>
	effort.seconds * (metres / effort.metres) ** FATIGUE_EXPONENT;

export const predictFrom = (
	efforts: readonly BestEffort[],
	metres: number,
): { seconds: number; from: BestEffort } | null => {
	const ranked = efforts
		.map((from) => ({ seconds: predictTime(from, metres), from }))
		.sort((a, b) => a.seconds - b.seconds);
	return ranked[0] ?? null;
};
