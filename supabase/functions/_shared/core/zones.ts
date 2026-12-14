export type ZoneSeconds = readonly (number | null)[];

const ZONES = 5;

export const zoneTotals = (sessions: readonly ZoneSeconds[]): number[] =>
	Array.from({ length: ZONES }, (_, zone) =>
		sessions.reduce((sum, session) => sum + (session[zone] ?? 0), 0),
	);

export const zoneShares = (totals: readonly number[]): number[] => {
	const all = totals.reduce((sum, seconds) => sum + seconds, 0);
	return totals.map((seconds) => (all ? seconds / all : 0));
};
