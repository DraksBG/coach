export type Forecast = { date: string; maxC: number; minC: number; rainMm: number; windKmh: number };

const RULES: readonly { applies: (day: Forecast) => boolean; advice: string }[] = [
	{
		applies: (day) => day.maxC >= 30,
		advice: 'Very hot: train early or late, run by effort instead of pace and carry water.',
	},
	{
		applies: (day) => day.maxC >= 25 && day.maxC < 30,
		advice: 'Warm: expect easy pace to be 10 to 20 seconds per km slower and drink more.',
	},
	{ applies: (day) => day.maxC <= 0, advice: 'Freezing: warm up longer and watch for ice.' },
	{
		applies: (day) => day.windKmh >= 30,
		advice: 'Windy: start into the wind and judge hard parts by effort.',
	},
	{
		applies: (day) => day.rainMm >= 5,
		advice: 'Wet: pick shoes with grip and a route without slippery paving.',
	},
];

export const weatherAdvice = (day: Forecast): string[] =>
	RULES.filter((rule) => rule.applies(day)).map((rule) => rule.advice);

export const weatherLine = (day: Forecast): string =>
	[
		`${Math.round(day.minC)} to ${Math.round(day.maxC)} °C`,
		day.rainMm >= 1 ? `${Math.round(day.rainMm)} mm rain` : 'dry',
		`wind up to ${Math.round(day.windKmh)} km/h`,
	].join(', ');
