const round = (value: number) => Math.round(value * 10) / 10;

export const pointAt = (
	values: readonly number[],
	index: number,
	min: number,
	max: number,
	width: number,
	height: number,
) => ({
	x: round(values.length > 1 ? (index / (values.length - 1)) * width : 0),
	y: round(height - (((values[index] ?? min) - min) / (max - min || 1)) * height),
});

export const linePoints = (
	values: readonly number[],
	min: number,
	max: number,
	width: number,
	height: number,
) =>
	values
		.map((_, index) => {
			const { x, y } = pointAt(values, index, min, max, width, height);
			return `${x},${y}`;
		})
		.join(' ');

export type ScrubKind = 'point' | 'bar';

export const scrubIndex = (x: number, width: number, count: number, kind: ScrubKind): number | null => {
	if (count === 0 || width <= 0) {
		return null;
	}
	const share = Math.min(Math.max(x / width, 0), 1);
	const index = kind === 'point' ? Math.round(share * (count - 1)) : Math.floor(share * count);
	return Math.min(index, count - 1);
};

export type BarRect = { bar: number; part: number; x: number; y: number; width: number; height: number };

export const barRects = (
	bars: readonly (readonly number[])[],
	max: number,
	width: number,
	height: number,
	gap: number,
): BarRect[] => {
	const slot = bars.length ? width / bars.length : 0;
	return bars.flatMap((parts, bar) => {
		let top = height;
		return parts.map((value, part) => {
			const tall = max > 0 ? (value / max) * height : 0;
			top -= tall;
			return {
				bar,
				part,
				x: round(bar * slot + gap / 2),
				y: round(top),
				width: round(Math.max(slot - gap, 0)),
				height: round(tall),
			};
		});
	});
};
