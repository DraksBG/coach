import type {
	AcceptAllResult,
	Availability,
	Gear,
	GearDraft,
	HabitEntry,
	Trip,
	TripDraft,
	Activity,
	ActivityDetail,
	CoachMessage,
	CoachNote,
	Feedback,
	Forecast,
	Goal,
	GoalDraft,
	HealthDay,
	HealthDetail,
	Picture,
	Planned,
	Proposal,
	Session,
	SetDraft,
	SessionDetail,
	Settings,
	StrengthSet,
	SyncRun,
	TimeOff,
	TimeOffDraft,
} from '@/data/types';

export type Data = {
	auth: {
		current: () => Promise<Session | null>;
		onChange: (listener: (session: Session | null) => void) => () => void;
		signIn: (email: string, password: string) => Promise<void>;
		signUp: (email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
		signOut: () => Promise<void>;
	};
	activities: {
		since: (date: string) => Promise<Activity[]>;
		between: (from: string, to: string) => Promise<Activity[]>;
		detail: (id: number) => Promise<SessionDetail | null>;
		debrief: (id: number) => Promise<string | null>;
		details: (since: string) => Promise<ActivityDetail[]>;
	};
	health: {
		since: (date: string) => Promise<HealthDay[]>;
		details: (date: string) => Promise<HealthDetail[]>;
	};
	sync: { last: () => Promise<SyncRun | null>; run: () => Promise<void> };
	coach: {
		messages: () => Promise<CoachMessage[]>;
		send: (text: string, pictures?: readonly Picture[]) => Promise<void>;
	};
	plan: {
		between: (from: string, to: string) => Promise<Planned[]>;
		one: (id: number) => Promise<Planned | null>;
		move: (id: number, date: string) => Promise<void>;
		skip: (id: number) => Promise<void>;
	};
	proposals: {
		pending: () => Promise<Proposal[]>;
		decide: (id: number, accept: boolean) => Promise<void>;
		acceptAll: (ids: readonly number[]) => Promise<AcceptAllResult>;
	};
	goals: {
		all: () => Promise<Goal[]>;
		add: (goal: GoalDraft) => Promise<void>;
		setDone: (id: number, done: boolean) => Promise<void>;
		remove: (id: number) => Promise<void>;
	};
	feedback: {
		of: (activityId: number) => Promise<Feedback | null>;
		save: (feedback: Feedback) => Promise<void>;
	};
	settings: { get: () => Promise<Settings>; save: (settings: Settings) => Promise<void> };
	timeOff: {
		all: () => Promise<TimeOff[]>;
		add: (period: TimeOffDraft) => Promise<void>;
		remove: (id: number) => Promise<void>;
	};
	habits: {
		since: (date: string) => Promise<HabitEntry[]>;
		set: (date: string, habit: string, on: boolean) => Promise<void>;
	};
	availability: {
		between: (from: string, to: string) => Promise<Availability[]>;
		set: (date: string, minutes: number | null) => Promise<void>;
	};
	trips: {
		all: () => Promise<Trip[]>;
		add: (trip: TripDraft) => Promise<void>;
		remove: (id: number) => Promise<void>;
	};
	gear: {
		all: () => Promise<Gear[]>;
		add: (item: GearDraft) => Promise<void>;
		retire: (id: number, date: string) => Promise<void>;
		remove: (id: number) => Promise<void>;
	};
	notes: { all: () => Promise<CoachNote[]>; remove: (id: number) => Promise<void> };
	weather: { on: (date: string) => Promise<Forecast | null> };
	strength: {
		since: (date: string) => Promise<StrengthSet[]>;
		add: (set: SetDraft) => Promise<void>;
		remove: (id: number) => Promise<void>;
	};
};
