type Item = Record<string, unknown>;

const num = (value: unknown): number | null =>
	typeof value === 'number' && Number.isFinite(value) ? value : null;

const dated = (list: unknown): Item[] =>
	Array.isArray(list) ? list.filter((item) => item && typeof item.calendarDate === 'string') : [];

const listOf = (body: unknown, key: string): Item[] =>
	dated(body && typeof body === 'object' ? (body as Item)[key] : undefined);

const inner = (item: unknown, key: string): unknown =>
	item && typeof item === 'object' ? (item as Item)[key] : undefined;

const deep = (item: unknown, ...path: string[]): number | null =>
	num(path.reduce<unknown>((value, key) => inner(value, key), item));

const whole = (value: number | null): number | null => (value === null ? null : Math.round(value));

export const restingRows = (daily: unknown) =>
	listOf(daily, 'data')
		.map((day) => ({
			date: String(day.calendarDate),
			resting_hr: deep(day, 'heartRate', 'restingValue'),
			stress_avg: whole(deep(day, 'stress', 'avgLevel')),
			battery_high: whole(deep(day, 'bodyBattery', 'maxValue')),
			battery_low: whole(deep(day, 'bodyBattery', 'minValue')),
			battery_charged: whole(deep(day, 'bodyBattery', 'chargedValue')),
			battery_drained: whole(deep(day, 'bodyBattery', 'drainedValue')),
			respiration: deep(day, 'respiration', 'avgValue'),
			spo2: deep(day, 'pulseOx', 'avgValue'),
			steps: whole(deep(day, 'movement', 'steps', 'value')),
		}))
		.filter((row) => row.resting_hr !== null);

export const hrvRows = (hrv: unknown) =>
	listOf(hrv, 'hrvSummaries')
		.map((night) => ({ date: String(night.calendarDate), hrv_ms: num(night.lastNightAvg) }))
		.filter((row) => row.hrv_ms !== null);

const DAY_MIN = 1440;

const minuteOfDay = (localMs: number | null): number | null =>
	localMs === null ? null : Math.floor(localMs / 60000) % DAY_MIN;

export const sleepRows = (sleep: unknown) =>
	dated(sleep)
		.map((night) => ({
			date: String(night.calendarDate),
			sleep_s: num(night.sleepTimeSeconds),
			sleep_score: deep(night, 'sleepScores', 'overall', 'value'),
			deep_s: whole(num(night.deepSleepSeconds)),
			light_s: whole(num(night.lightSleepSeconds)),
			rem_s: whole(num(night.remSleepSeconds)),
			awake_s: whole(num(night.awakeSleepSeconds)),
			need_min: whole(deep(night, 'sleepNeed', 'actual')),
			next_need_min: whole(deep(night, 'nextSleepNeed', 'actual')),
			bed_min: minuteOfDay(num(night.sleepStartTimestampLocal)),
			wake_min: minuteOfDay(num(night.sleepEndTimestampLocal)),
			sleep_respiration: num(night.averageRespirationValue),
			sleep_stress: num(night.avgSleepStress),
		}))
		.filter((row) => row.sleep_s !== null);
