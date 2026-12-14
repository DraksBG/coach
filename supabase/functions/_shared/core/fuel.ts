import type { Intensity } from './plan.ts';

export type FuelPlan = {
	carbsPerHour: readonly [number, number] | null;
	fluidMlPerHour: number;
	lines: string[];
};

const SHORT_MIN = 60;
const LONG_MIN = 150;
const WARM_C = 22;
const HOT_C = 28;

const carbsFor = (minutes: number, intensity: Intensity): readonly [number, number] | null => {
	if (minutes < SHORT_MIN || (minutes < 90 && intensity === 'easy')) {
		return null;
	}
	return minutes >= LONG_MIN ? [60, 90] : [30, 60];
};

const fluidFor = (maxC: number | null): number => {
	if (maxC === null || maxC < WARM_C) {
		return 500;
	}
	return maxC >= HOT_C ? 800 : 650;
};

export const fuelPlan = (minutes: number, intensity: Intensity, maxC: number | null): FuelPlan => {
	const carbs = carbsFor(minutes, intensity);
	const fluid = fluidFor(maxC);
	const hours = minutes / 60;
	const lines = carbs
		? [
				`Take ${carbs[0]} to ${carbs[1]} g of carbohydrate per hour, starting after 30 minutes.`,
				`That is about ${Math.round((carbs[0] * hours) / 25)} to ${Math.round((carbs[1] * hours) / 25)} gels or the same in drink over the session.`,
				`Drink about ${fluid} ml per hour${maxC !== null && maxC >= WARM_C ? ', with electrolytes in the heat' : ''}.`,
				'Eat a meal rich in carbohydrate 2 to 3 hours before.',
			]
		: [
				'Water is enough for this session.',
				`Drink to thirst${maxC !== null && maxC >= WARM_C ? `, about ${fluid} ml per hour in this heat` : ''}.`,
			];
	return { carbsPerHour: carbs, fluidMlPerHour: fluid, lines };
};
