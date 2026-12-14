import { sportFamily } from './plan.ts';

type Comparable = { id: number; sport: string; localDate: string; distanceM: number | null };

const TOLERANCE = 0.15;

const sameKind = (a: string, b: string): boolean =>
	sportFamily(a) === 'other' ? a === b : sportFamily(a) === sportFamily(b);

export const similarBefore = <A extends Comparable>(session: A, others: readonly A[]): A | null => {
	const metres = session.distanceM ?? 0;
	if (metres <= 0) {
		return null;
	}
	return (
		others
			.filter(
				(other) =>
					other.id !== session.id &&
					other.localDate < session.localDate &&
					sameKind(session.sport, other.sport) &&
					Math.abs((other.distanceM ?? 0) - metres) <= metres * TOLERANCE,
			)
			.sort((a, b) => b.localDate.localeCompare(a.localDate))[0] ?? null
	);
};
