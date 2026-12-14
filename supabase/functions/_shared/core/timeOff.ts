export type OffKind = 'holiday' | 'unwell' | 'injury';

export type TimeOff = { from: string; to: string; kind: OffKind; note: string };

export const OFF_KINDS: readonly { key: OffKind; label: string; means: string }[] = [
	{ key: 'holiday', label: 'Holiday', means: 'no planned sessions unless asked for' },
	{ key: 'unwell', label: 'Not at 100%', means: 'easy sessions only, no pace targets' },
	{ key: 'injury', label: 'Injury', means: 'no running until cleared, other sports only if pain-free' },
];

export const offOn = <T extends TimeOff>(date: string, periods: readonly T[]): T | null =>
	periods.find((period) => period.from <= date && date <= period.to) ?? null;

export const offLabel = (kind: OffKind): string => OFF_KINDS.find((row) => row.key === kind)?.label ?? kind;
