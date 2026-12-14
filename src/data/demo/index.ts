import { dateOf, daysBefore } from '@core/days';
import type { Data } from '@/data/ports';
import {
	DEFAULT_SETTINGS,
	type Availability,
	type Feedback,
	type Gear,
	type HabitEntry,
	type TimeOff,
	type Trip,
} from '@/data/types';
import { demoSessions } from '@/data/demo/sessions';
import { demoReply } from '@/data/demo/coach';
import { acceptedAll, answered, demoProposals } from '@/data/demo/proposals';
import { demoGoals, demoMessages, demoNights, demoPlan, demoSets } from '@/data/demo/state';

const REPLY_MS = 400;

const today = dateOf(new Date());
const sessions = demoSessions(today);
const nights = demoNights(today);

const state = {
	plan: demoPlan(today),
	settings: DEFAULT_SETTINGS,
	timeOff: [] as TimeOff[],
	habits: [3, 6, 9, 12].map((ago) => ({ date: daysBefore(today, ago), habit: 'alcohol' })) as HabitEntry[],
	availability: [{ date: daysBefore(today, -2), minutes: 0 }] as Availability[],
	trips: [] as Trip[],
	gear: [
		{
			id: 1,
			name: 'Daily trainers',
			sport: 'running',
			startedOn: daysBefore(today, 150),
			startKm: 0,
			limitKm: 700,
			retiredOn: null,
		},
	] as Gear[],
	syncedAt: `${today}T00:01:00`,
	notes: [{ id: 1, createdOn: today, note: 'Runs with Runna on Tuesday, Thursday and Sunday' }],
	proposals: demoProposals(today),
	goals: demoGoals(today),
	sets: demoSets(today),
	messages: demoMessages(),
	feedback: new Map<number, Feedback>(),
	nextId: 100,
};

const newId = () => (state.nextId += 1);

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, REPLY_MS));

export const demoData: Data = {
	auth: {
		current: async () => ({ userId: 'demo', email: 'demo@example.com' }),
		onChange: () => () => undefined,
		signIn: async () => undefined,
		signUp: async () => ({ needsConfirmation: false }),
		signOut: async () => undefined,
	},
	activities: {
		since: async (date) => sessions.filter((a) => a.localDate >= date),
		between: async (from, to) => sessions.filter((a) => a.localDate >= from && a.localDate <= to),
		detail: async (id) => sessions.find((a) => a.id === id) ?? null,
		debrief: async (id) =>
			sessions.some((a) => a.id === id)
				? 'A steady aerobic run that added to your base. Heart rate stayed in zone 2 for most of it, which is what the day asked for. Cadence dropped in the last kilometres, so keep the next easy run short. Tomorrow can go ahead as planned.'
				: null,
		details: async (since) => sessions.filter((a) => a.localDate >= since),
	},
	health: {
		since: async (date) => nights.filter((n) => n.date >= date),
		details: async (date) => nights.filter((n) => n.date >= date),
	},
	sync: {
		last: async () => ({ finishedAt: state.syncedAt }),
		run: async () => {
			await wait();
			state.syncedAt = new Date().toISOString();
		},
	},
	coach: {
		messages: async () => state.messages,
		send: async (text, pictures = []) => {
			await wait();
			const createdAt = new Date().toISOString();
			const reply = pictures.length
				? `Demo coach: I looked at ${pictures.length} pictures of your running.`
				: demoReply(text);
			state.messages = [
				...state.messages,
				{ id: newId(), role: 'user', content: text, createdAt },
				{ id: newId(), role: 'assistant', content: reply, createdAt },
			];
		},
	},
	plan: {
		between: async (from, to) => state.plan.filter((p) => p.date >= from && p.date <= to),
		one: async (id) => state.plan.find((p) => p.id === id) ?? null,
		move: async (id, date) => {
			state.plan = state.plan.map((p) => (p.id === id ? { ...p, date } : p));
		},
		skip: async (id) => {
			state.plan = state.plan.filter((p) => p.id !== id);
		},
	},
	settings: {
		get: async () => state.settings,
		save: async (next) => {
			state.settings = next;
		},
	},
	timeOff: {
		all: async () => state.timeOff,
		add: async (period) => {
			state.timeOff = [...state.timeOff, { ...period, id: newId() }];
		},
		remove: async (id) => {
			state.timeOff = state.timeOff.filter((p) => p.id !== id);
		},
	},
	proposals: {
		pending: async () => state.proposals,
		decide: async (id, accept) => {
			const next = answered(state.proposals, state.plan, id, accept);
			state.proposals = next.waiting;
			if (next.problem) {
				throw new Error(next.problem);
			}
		},
		acceptAll: async (ids) => {
			await wait();
			const next = acceptedAll(state.proposals, state.plan, ids);
			state.proposals = next.waiting;
			return next.result;
		},
	},
	goals: {
		all: async () => state.goals,
		add: async (goal) => {
			state.goals = [...state.goals, { ...goal, id: newId(), done: false }];
		},
		setDone: async (id, done) => {
			state.goals = state.goals.map((g) => (g.id === id ? { ...g, done } : g));
		},
		remove: async (id) => {
			state.goals = state.goals.filter((g) => g.id !== id);
		},
	},
	feedback: {
		of: async (id) => state.feedback.get(id) ?? null,
		save: async (entry) => {
			state.feedback.set(entry.activityId, entry);
		},
	},
	habits: {
		since: async (date) => state.habits.filter((entry) => entry.date >= date),
		set: async (date, habit, on) => {
			const rest = state.habits.filter((entry) => entry.date !== date || entry.habit !== habit);
			state.habits = on ? [...rest, { date, habit }] : rest;
		},
	},
	availability: {
		between: async (from, to) => state.availability.filter((day) => day.date >= from && day.date <= to),
		set: async (date, minutes) => {
			const rest = state.availability.filter((day) => day.date !== date);
			state.availability = minutes === null ? rest : [...rest, { date, minutes }];
		},
	},
	trips: {
		all: async () => state.trips,
		add: async (trip) => {
			state.trips = [...state.trips, { ...trip, id: newId() }];
		},
		remove: async (id) => {
			state.trips = state.trips.filter((trip) => trip.id !== id);
		},
	},
	gear: {
		all: async () => state.gear,
		add: async (item) => {
			state.gear = [...state.gear, { ...item, id: newId(), retiredOn: null }];
		},
		retire: async (id, date) => {
			state.gear = state.gear.map((item) => (item.id === id ? { ...item, retiredOn: date } : item));
		},
		remove: async (id) => {
			state.gear = state.gear.filter((item) => item.id !== id);
		},
	},
	notes: {
		all: async () => state.notes,
		remove: async (id) => {
			state.notes = state.notes.filter((n) => n.id !== id);
		},
	},
	weather: { on: async (date) => ({ date, maxC: 27, minC: 14, rainMm: 0, windKmh: 34 }) },
	strength: {
		since: async (date) => state.sets.filter((s) => s.date >= date),
		add: async (set) => {
			state.sets = [...state.sets, { ...set, id: newId() }];
		},
		remove: async (id) => {
			state.sets = state.sets.filter((s) => s.id !== id);
		},
	},
};
