import type { OffKind } from '../timeOff.ts';
import type { Intensity, PlanSource, PlanSport } from '../plan.ts';

export type Session = {
	id: number;
	local_date: string;
	sport: string;
	name: string;
	duration_s: number;
	distance_m: number | null;
	avg_hr: number | null;
	load: number | null;
};

export type Night = {
	date: string;
	resting_hr: number | null;
	hrv_ms: number | null;
	sleep_s: number | null;
	sleep_score: number | null;
	sleep_respiration?: number | null;
	spo2?: number | null;
	stress_avg?: number | null;
	battery_high?: number | null;
	battery_low?: number | null;
	deep_s?: number | null;
	rem_s?: number | null;
	need_min?: number | null;
};

export type Note = { id: number; created_on: string; note: string };

export type Goal = {
	id: number;
	sport: PlanSport;
	event: string;
	title: string;
	date: string;
	target_s: number | null;
	note: string;
	priority?: 'A' | 'B' | 'C';
};

export type Feeling = { activity_id: number; feel: number; note: string };

export type LiftedSet = { date: string; exercise: string; reps: number; weight_kg: number };

export type Preferences = {
	days_per_week: number;
	long_day: number;
	strength_per_week: number;
	race_5k_s: number | null;
};

export type AvailableDay = { date: string; minutes: number };

export type TripRow = { from_date: string; to_date: string; shift_h: number; place: string };

export type OffPeriod = { from_date: string; to_date: string; kind: OffKind; note: string };

export type Split = { sport: string; metres: number; seconds: number };

export type Thresholds = { maxHr: number | null; thresholdHr: number | null } | null;

export type SessionFields = {
	date: string;
	sport: PlanSport;
	title: string;
	details: string;
	duration_min: number;
	intensity: Intensity;
	source: PlanSource;
};

export type PlannedDraft = SessionFields & { change_note: string };

export type Planned = PlannedDraft & { id: number };

export type ProposalDraft = {
	action: 'add' | 'update' | 'remove';
	plan_id: number | null;
	change: Partial<SessionFields>;
	summary: string;
	reason: string;
	batch?: string;
};

export type ProposalStatus = 'pending' | 'accepted' | 'declined' | 'replaced';

export type Proposal = ProposalDraft & { id: number; status: ProposalStatus; created_on: string };

export type CoachStore = {
	sessions: (from: string, to: string, sport?: string) => Promise<Session[]>;
	sessionRaw: (id: number) => Promise<Record<string, unknown> | null>;
	nights: (from: string, to: string) => Promise<Night[]>;
	thresholds: () => Promise<Thresholds>;
	goals: () => Promise<Goal[]>;
	feelings: (ids: readonly number[]) => Promise<Feeling[]>;
	lifts: (from: string, to: string) => Promise<LiftedSet[]>;
	preferences: () => Promise<Preferences | null>;
	timeOff: (from: string, to: string) => Promise<OffPeriod[]>;
	availability: (from: string, to: string) => Promise<AvailableDay[]>;
	trips: (from: string, to: string) => Promise<TripRow[]>;
	splits: (from: string, to: string) => Promise<Split[]>;
	notes: () => Promise<Note[]>;
	addNote: (note: string) => Promise<Note>;
	removeNote: (id: number) => Promise<boolean>;
	plan: (from: string, to: string) => Promise<Planned[]>;
	planned: (id: number) => Promise<Planned | null>;
	addPlanned: (draft: PlannedDraft) => Promise<Planned>;
	updatePlanned: (id: number, patch: Partial<PlannedDraft>) => Promise<Planned | null>;
	removePlanned: (id: number) => Promise<boolean>;
	proposals: (since: string) => Promise<Proposal[]>;
	proposal: (id: number) => Promise<Proposal | null>;
	propose: (draft: ProposalDraft) => Promise<Proposal>;
	markProposal: (id: number, from: ProposalStatus, to: ProposalStatus) => Promise<boolean>;
};
