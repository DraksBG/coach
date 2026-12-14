import { daysBefore } from '../days.ts';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const isDate = (value: unknown): value is string =>
	typeof value === 'string' && DATE.test(value) && !Number.isNaN(Date.parse(value));

export const refuse = (problem: string): never => {
	throw new Error(problem);
};

const missing = (value: unknown): boolean => value === undefined || value === null;

export const dateArg = (value: unknown, name: string, fallback?: string): string => {
	if (missing(value) && fallback !== undefined) {
		return fallback;
	}
	if (!isDate(value)) {
		throw new Error(`${name} must be a date like 2026-11-12`);
	}
	return value;
};

export const rangeArg = (input: Record<string, unknown>, today: string, defaultDays: number) => {
	const to = dateArg(input.to, 'to', today);
	return { from: dateArg(input.from, 'from', daysBefore(to, defaultDays)), to };
};

export const intArg = (value: unknown, fallback: number, min: number, max: number): number =>
	typeof value === 'number' && Number.isFinite(value)
		? Math.min(Math.max(Math.round(value), min), max)
		: fallback;

export const textArg = (value: unknown, max: number): string =>
	typeof value === 'string' ? value.trim().slice(0, max) : '';

export const idArg = (value: unknown, name = 'id'): number => {
	if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
		throw new Error(`${name} must be a number`);
	}
	return value;
};

export const choiceArg = <T extends string>(
	value: unknown,
	name: string,
	choices: readonly T[],
	fallback?: T,
): T => {
	if (missing(value) && fallback !== undefined) {
		return fallback;
	}
	const choice = choices.find((item) => item === value);
	if (!choice) {
		throw new Error(`${name} must be one of: ${choices.join(', ')}`);
	}
	return choice;
};
