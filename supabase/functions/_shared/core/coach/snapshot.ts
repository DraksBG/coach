import { availabilityLine } from '../availability.ts';
import { weekday } from '../days.ts';
import { lines, nightLine, noteLine, plannedLine, proposalLine, sessionLine, whole } from './format.ts';
import {
	feelingLine,
	goalLine,
	liftLines,
	offLine,
	paceLines,
	preferenceLine,
	tripRowLine,
} from './formatAthlete.ts';
import type {
	AvailableDay,
	Feeling,
	Goal,
	LiftedSet,
	Night,
	Note,
	OffPeriod,
	Planned,
	Preferences,
	Proposal,
	Session,
	Thresholds,
	TripRow,
} from './store.ts';

export type SnapshotInput = {
	today: string;
	form: { fitness: number; fatigue: number; form: number } | null;
	thresholds: Thresholds;
	sessions: readonly Session[];
	nights: readonly Night[];
	plan: readonly Planned[];
	proposals: readonly Proposal[];
	notes: readonly Note[];
	goals: readonly Goal[];
	feelings: readonly Feeling[];
	lifts: readonly LiftedSet[];
	preferences: Preferences | null;
	five: number | null;
	timeOff: readonly OffPeriod[];
	availability: readonly AvailableDay[];
	trips: readonly TripRow[];
};

const formLine = (form: SnapshotInput['form']): string =>
	form ? `Fitness ${whole(form.fitness)}, fatigue ${whole(form.fatigue)}, form ${whole(form.form)}` : 'none';

const thresholdLine = (thresholds: Thresholds): string =>
	[
		thresholds?.maxHr ? `Max HR ${whole(thresholds.maxHr)}` : null,
		thresholds?.thresholdHr ? `lactate threshold HR ${whole(thresholds.thresholdHr)}` : null,
	]
		.filter((item) => item !== null)
		.join(', ') || 'none';

const proposed = (proposals: readonly Proposal[], status: Proposal['status']): string =>
	lines(proposals.filter((proposal) => proposal.status === status).map(proposalLine));

export const snapshot = (input: SnapshotInput): string =>
	[
		`Today is ${weekday(input.today)}, ${input.today}.`,
		`Training load today:\n${formLine(input.form)}`,
		`Heart rate thresholds from Garmin:\n${thresholdLine(input.thresholds)}`,
		`Training preferences: ${preferenceLine(input.preferences)}`,
		`Running paces to prescribe:\n${lines(paceLines(input.five, input.preferences?.race_5k_s != null))}`,
		`Time off, today and ahead:\n${lines(input.timeOff.map(offLine))}`,
		`Days in the next two weeks the athlete marked as limited:\n${lines(input.availability.map(availabilityLine))}`,
		`Trips across time zones, now and ahead:\n${lines(input.trips.map(tripRowLine))}`,
		`Goals the athlete set in the app:\n${lines(input.goals.map((goal) => goalLine(goal, input.today)))}`,
		`Recorded sessions in the last 14 days:\n${lines(input.sessions.map(sessionLine))}`,
		`How those sessions felt to the athlete:\n${lines(input.feelings.map(feelingLine))}`,
		`Strength sets logged in the last 14 days:\n${lines(liftLines(input.lifts))}`,
		`Recovery in the last 7 nights:\n${lines(input.nights.map(nightLine))}`,
		`Training plan, today and the next 7 days:\n${lines(input.plan.map(plannedLine))}`,
		`Changes waiting for the athlete to accept or decline:\n${proposed(input.proposals, 'pending')}`,
		`Changes the athlete declined in the last 3 days:\n${proposed(input.proposals, 'declined')}`,
		`Saved notes:\n${lines(input.notes.map(noteLine))}`,
	].join('\n\n');
