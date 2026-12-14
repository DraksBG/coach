export type ActivityRow = {
	id: number;
	sport: string;
	name: string;
	started_at: string;
	local_date: string;
	duration_s: number;
	distance_m: number | null;
	avg_hr: number | null;
	max_hr: number | null;
	load: number | null;
	raw: unknown;
};

type Item = Record<string, unknown>;

const num = (value: unknown): number | null =>
	typeof value === 'number' && Number.isFinite(value) ? value : null;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const sportOf = (item: Item): string => {
	const type = item.activityType;
	const key = type && typeof type === 'object' ? (type as Item).typeKey : undefined;
	return text(key) || 'other';
};

export const toActivity = (raw: unknown): ActivityRow | null => {
	if (!raw || typeof raw !== 'object') {
		return null;
	}
	const item = raw as Item;
	const id = num(item.activityId);
	const gmt = text(item.startTimeGMT);
	if (id === null || !gmt) {
		return null;
	}
	return {
		id,
		sport: sportOf(item),
		name: text(item.activityName),
		started_at: `${gmt.replace(' ', 'T')}Z`,
		local_date: (text(item.startTimeLocal) || gmt).slice(0, 10),
		duration_s: num(item.duration) ?? 0,
		distance_m: num(item.distance),
		avg_hr: num(item.averageHR),
		max_hr: num(item.maxHR),
		load: num(item.activityTrainingLoad),
		raw,
	};
};
