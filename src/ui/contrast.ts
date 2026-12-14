const channels = (hex: string) => [1, 3, 5, 7].map((at) => parseInt(hex.slice(at, at + 2) || 'ff', 16));

const hexOf = (values: readonly number[]) =>
	`#${values.map((value) => Math.round(value).toString(16).padStart(2, '0').toUpperCase()).join('')}`;

const linear = (value: number) => {
	const share = value / 255;
	return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
};

const WEIGHTS = [0.2126, 0.7152, 0.0722];

const luminance = (hex: string) =>
	channels(hex)
		.slice(0, 3)
		.reduce((sum, value, index) => sum + linear(value) * (WEIGHTS[index] ?? 0), 0);

export const flatten = (hex: string, base: string) => {
	const [, , , alpha = 255] = channels(hex);
	const under = channels(base);
	const share = alpha / 255;
	return hexOf(
		channels(hex)
			.slice(0, 3)
			.map((value, index) => value * share + (under[index] ?? 0) * (1 - share)),
	);
};

export const contrast = (one: string, other: string) => {
	const a = luminance(one);
	const b = luminance(other);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const hueOf = (hex: string) => {
	const [red = 0, green = 0, blue = 0] = channels(hex).map((value) => value / 255);
	const top = Math.max(red, green, blue);
	const spread = top - Math.min(red, green, blue);
	if (!spread) {
		return 0;
	}
	const sixth =
		top === red
			? (green - blue) / spread
			: top === green
				? (blue - red) / spread + 2
				: (red - green) / spread + 4;
	return (sixth * 60 + 360) % 360;
};

export const hueGap = (one: string, other: string) => {
	const gap = Math.abs(hueOf(one) - hueOf(other));
	return Math.min(gap, 360 - gap);
};
