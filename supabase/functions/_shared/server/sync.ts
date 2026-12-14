import { windows } from '../core/days.ts';
import { toActivity } from '../core/garminActivity.ts';
import { hrvRows, restingRows, sleepRows } from '../core/garminHealth.ts';
import { unwrap, type Db } from './clients.ts';
import type { Garmin } from './garmin.ts';
import { messageOf } from './http.ts';

const PAGE = 100;

type Source = {
	kind: string;
	chunkDays: number;
	ranged: boolean;
	path: (from: string, to: string) => string;
	rows: (body: unknown) => Record<string, unknown>[];
};

const SOURCES: readonly Source[] = [
	{
		kind: 'daily',
		chunkDays: 90,
		ranged: true,
		path: () => '/usersummary-service/v2/dailysummaries',
		rows: restingRows,
	},
	{
		kind: 'hrv',
		chunkDays: 90,
		ranged: false,
		path: (from, to) => `/hrv-service/hrv/daily/${from}/${to}`,
		rows: hrvRows,
	},
	{
		kind: 'sleep',
		chunkDays: 28,
		ranged: true,
		path: () => '/sleep-service/sleep/dailySleepSummariesByDate',
		rows: sleepRows,
	},
];

const activityItems = async (api: Garmin, from: string, to: string): Promise<unknown[]> => {
	const all: unknown[] = [];
	for (let start = 0; ; start += PAGE) {
		const page = await api('/activitylist-service/activities/search/activities', {
			start,
			limit: PAGE,
			startDate: from,
			endDate: to,
		});
		const items = Array.isArray(page) ? page : [];
		all.push(...items);
		if (items.length < PAGE) {
			return all;
		}
	}
};

const syncActivities = async (db: Db, api: Garmin, from: string, to: string): Promise<number> => {
	const rows = (await activityItems(api, from, to)).map(toActivity).filter((row) => row !== null);
	if (rows.length) {
		unwrap(await db.from('activities').upsert(rows));
	}
	return rows.length;
};

const keepRaw = async (db: Db, kind: string, body: unknown): Promise<void> => {
	unwrap(await db.from('garmin_raw').upsert({ kind, key: 'latest', body }));
};

const syncWindow = async (db: Db, api: Garmin, source: Source, from: string, to: string, newest: boolean) => {
	const body =
		(await api(source.path(from, to), source.ranged ? { startDate: from, endDate: to } : {})) ?? {};
	if (newest) {
		await keepRaw(db, source.kind, body);
	}
	const rows = source.rows(body);
	if (rows.length) {
		unwrap(await db.from('daily_health').upsert(rows));
	}
	return rows.length;
};

const syncSource = async (db: Db, api: Garmin, source: Source, from: string, to: string): Promise<string> => {
	let days = 0;
	try {
		for (const [index, window] of windows(from, to, source.chunkDays).entries()) {
			days += await syncWindow(db, api, source, window.from, window.to, index === 0);
		}
		return `${days} days`;
	} catch (error) {
		return `${days} days, then ${messageOf(error)}`;
	}
};

const syncZones = async (db: Db, api: Garmin): Promise<string> => {
	try {
		await keepRaw(db, 'zones', (await api('/biometric-service/heartRateZones/v2')) ?? {});
		return 'ok';
	} catch (error) {
		return messageOf(error);
	}
};

export const runSync = async (db: Db, api: Garmin, from: string, to: string) => {
	const activities = await syncActivities(db, api, from, to);
	const sources: Record<string, string> = { zones: await syncZones(db, api) };
	for (const source of SOURCES) {
		sources[source.kind] = await syncSource(db, api, source, from, to);
	}
	return { from, to, activities, sources };
};
