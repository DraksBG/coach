export type Reading = { date: string; value: number | null };

export type RecordMark = { date: string; value: number };

const marks = (rows: readonly Reading[]): RecordMark[] =>
	rows.flatMap((row) => (row.value === null || row.value <= 0 ? [] : [{ date: row.date, value: row.value }]));

export const fastest = (rows: readonly Reading[]): RecordMark | null =>
	marks(rows).reduce<RecordMark | null>(
		(best, mark) => (best && best.value <= mark.value ? best : mark),
		null,
	);

export const longest = (rows: readonly Reading[]): RecordMark | null =>
	marks(rows).reduce<RecordMark | null>(
		(best, mark) => (best && best.value >= mark.value ? best : mark),
		null,
	);

const FASTEST_PACE = 150;

export const plausibleSplit = (metres: number, seconds: number | null): number | null =>
	seconds !== null && seconds / (metres / 1000) >= FASTEST_PACE ? seconds : null;

export type CurvePoint = { metres: number; seconds: number | null };

export const paceCurve = (
	efforts: readonly { date: string; bests: readonly (readonly [number, number | null])[] }[],
	from: string,
	to: string,
): CurvePoint[] => {
	const inRange = efforts.filter((effort) => effort.date >= from && effort.date <= to);
	const marks = [...new Set(efforts.flatMap((effort) => effort.bests.map(([metres]) => metres)))].sort(
		(a, b) => a - b,
	);
	return marks.map((metres) => {
		const times = inRange.flatMap((effort) => {
			const seconds = effort.bests.find(([mark]) => mark === metres)?.[1] ?? null;
			return plausibleSplit(metres, seconds) === null ? [] : [seconds as number];
		});
		return { metres, seconds: times.length ? Math.min(...times) : null };
	});
};
