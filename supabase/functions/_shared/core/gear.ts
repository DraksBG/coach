import { sportFamily, type PlanSport } from './plan.ts';

export type GearItem = {
	sport: PlanSport;
	startedOn: string;
	startKm: number;
	limitKm: number | null;
	retiredOn: string | null;
};

type Used = { sport: string; localDate: string; distanceM: number | null };

const WARN_SHARE = 0.85;

export const DEFAULT_LIMIT_KM: Record<PlanSport, number | null> = {
	running: 700,
	cycling: 5000,
	swimming: null,
	strength: null,
	other: null,
};

export const gearKm = (item: GearItem, activities: readonly Used[]): number =>
	Math.round(
		item.startKm +
			activities
				.filter(
					(activity) =>
						sportFamily(activity.sport) === item.sport &&
						activity.localDate >= item.startedOn &&
						(item.retiredOn === null || activity.localDate <= item.retiredOn),
				)
				.reduce((sum, activity) => sum + (activity.distanceM ?? 0), 0) /
				1000,
	);

export type Wear = 'fine' | 'soon' | 'replace';

export const wearOf = (km: number, limitKm: number | null): Wear => {
	if (limitKm === null || km < limitKm * WARN_SHARE) {
		return 'fine';
	}
	return km >= limitKm ? 'replace' : 'soon';
};
