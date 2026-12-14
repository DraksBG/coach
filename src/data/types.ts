import type { SessionPart } from '@core/parts';
import type { OffKind } from '@core/timeOff';
import type { Intensity, PlanSource, PlanSport } from '@core/plan';

export type Session = { userId: string; email: string };

export type Activity = {
	id: number;
	sport: string;
	name: string;
	startedAt: string;
	localDate: string;
	durationS: number;
	distanceM: number | null;
	avgHr: number | null;
	load: number | null;
};

export type ActivityDetail = Activity & {
	maxHr: number | null;
	elevationM: number | null;
	calories: number | null;
	cadence: number | null;
	avgPower: number | null;
	aerobicEffect: number | null;
	anaerobicEffect: number | null;
	effectLabel: string | null;
	zone1S: number | null;
	zone2S: number | null;
	zone3S: number | null;
	zone4S: number | null;
	zone5S: number | null;
	best1kS: number | null;
	best5kS: number | null;
	best10kS: number | null;
	bestHalfS: number | null;
	bestMarathonS: number | null;
	strideCm: number | null;
	groundContactMs: number | null;
	verticalRatio: number | null;
	balanceLeft: number | null;
	normPower: number | null;
	gapSpeed: number | null;
	batteryChange: number | null;
	power1S: number | null;
	power2S: number | null;
	power3S: number | null;
	power4S: number | null;
	power5S: number | null;
};

export type SessionDetail = ActivityDetail & { parts: SessionPart[] };

export type CoachNote = { id: number; createdOn: string; note: string };

export type { Forecast } from '@core/weather';
export type { AcceptAllResult } from '@core/coach/decide';

export type HealthDay = {
	date: string;
	restingHr: number | null;
	hrvMs: number | null;
	sleepS: number | null;
	sleepScore: number | null;
};

export type HealthDetail = HealthDay & {
	stressAvg: number | null;
	batteryHigh: number | null;
	batteryLow: number | null;
	batteryCharged: number | null;
	batteryDrained: number | null;
	respiration: number | null;
	spo2: number | null;
	steps: number | null;
	deepS: number | null;
	lightS: number | null;
	remS: number | null;
	awakeS: number | null;
	needMin: number | null;
	nextNeedMin: number | null;
	bedMin: number | null;
	wakeMin: number | null;
	sleepRespiration: number | null;
	sleepStress: number | null;
};

export type SyncRun = { finishedAt: string };

export type CoachMessage = { id: number; role: 'user' | 'assistant'; content: string; createdAt: string };

export type Planned = {
	id: number;
	date: string;
	sport: PlanSport;
	title: string;
	details: string;
	durationMin: number;
	intensity: Intensity;
	source: PlanSource;
};

export type Proposal = { id: number; summary: string; reason: string };

export type Goal = {
	id: number;
	sport: PlanSport;
	event: string;
	title: string;
	date: string;
	distanceM: number | null;
	targetS: number | null;
	note: string;
	done: boolean;
	priority: Priority;
};

export type Priority = 'A' | 'B' | 'C';

export type Picture = { type: string; data: string };

export type HabitEntry = { date: string; habit: string };

export type Availability = { date: string; minutes: number };

export type Trip = { id: number; fromDate: string; toDate: string; shiftH: number; place: string };

export type TripDraft = Omit<Trip, 'id'>;

export type Gear = {
	id: number;
	name: string;
	sport: PlanSport;
	startedOn: string;
	startKm: number;
	limitKm: number | null;
	retiredOn: string | null;
};

export type GearDraft = Omit<Gear, 'id' | 'retiredOn'>;

export type GoalDraft = Omit<Goal, 'id' | 'done'>;

export type Feedback = { activityId: number; feel: number; note: string };

export type StrengthSet = { id: number; date: string; exercise: string; reps: number; weightKg: number };

export type SetDraft = Omit<StrengthSet, 'id'>;

export type Settings = {
	daysPerWeek: number;
	longDay: number;
	strengthPerWeek: number;
	race5kS: number | null;
};

export const DEFAULT_SETTINGS: Settings = { daysPerWeek: 5, longDay: 7, strengthPerWeek: 1, race5kS: null };

export type TimeOff = { id: number; fromDate: string; toDate: string; kind: OffKind; note: string };

export type TimeOffDraft = Omit<TimeOff, 'id'>;
