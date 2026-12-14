import { currentFive } from '../paces.ts';
import { sportFamily } from '../plan.ts';
import { plausibleSplit } from '../records.ts';
import { daysBefore } from '../days.ts';
import { dailyStress, LOAD_WARMUP_DAYS, trainingLoad, type DayLoad } from '../load.ts';
import { snapshot } from './snapshot.ts';
import type { CoachStore } from './store.ts';

const SESSION_DAYS = 14;
const NIGHTS = 7;
const PLAN_DAYS = 7;
const DECLINED_DAYS = 3;

export const loadSeries = async (store: CoachStore, from: string, to: string): Promise<DayLoad[]> => {
	const start = daysBefore(from, LOAD_WARMUP_DAYS);
	const stress = (await store.sessions(start, to)).map((s) => ({ date: s.local_date, stress: s.load ?? 0 }));
	return trainingLoad(dailyStress(stress, start, to)).filter((point) => point.date >= from);
};

const OFF_DAYS = 60;
const AVAILABLE_DAYS = 14;
const SPLIT_DAYS = 84;

export const snapshotOf = async (store: CoachStore, today: string): Promise<string> => {
	const since = daysBefore(today, SESSION_DAYS);
	const [
		load,
		sessions,
		nights,
		plan,
		proposals,
		thresholds,
		notes,
		goals,
		lifts,
		preferences,
		timeOff,
		splits,
		availability,
		trips,
	] = await Promise.all([
		loadSeries(store, today, today),
		store.sessions(since, today),
		store.nights(daysBefore(today, NIGHTS), today),
		store.plan(today, daysBefore(today, -PLAN_DAYS)),
		store.proposals(daysBefore(today, DECLINED_DAYS)),
		store.thresholds(),
		store.notes(),
		store.goals(),
		store.lifts(since, today),
		store.preferences(),
		store.timeOff(today, daysBefore(today, -OFF_DAYS)),
		store.splits(daysBefore(today, SPLIT_DAYS), today),
		store.availability(today, daysBefore(today, -AVAILABLE_DAYS)),
		store.trips(today, daysBefore(today, -OFF_DAYS)),
	]);
	const feelings = await store.feelings(sessions.map((session) => session.id));
	return snapshot({
		today,
		form: load.at(-1) ?? null,
		thresholds,
		sessions,
		nights,
		plan,
		proposals,
		notes,
		goals,
		feelings,
		lifts,
		preferences,
		timeOff,
		availability,
		trips,
		five: currentFive(
			preferences?.race_5k_s ?? null,
			splits.filter(
				(split) => sportFamily(split.sport) === 'running' && plausibleSplit(split.metres, split.seconds),
			),
		),
	});
};
