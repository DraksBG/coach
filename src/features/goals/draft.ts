import { eventOf, parseClock, parseDay } from '@core/goal';
import type { PlanSport } from '@core/plan';
import type { GoalDraft, Priority } from '@/data/types';

export type GoalForm = {
	sport: PlanSport;
	event: string;
	title: string;
	date: string;
	target: string;
	note: string;
	priority: Priority;
};

export const EMPTY_FORM: GoalForm = {
	sport: 'running',
	event: 'half',
	title: '',
	date: '',
	target: '',
	note: '',
	priority: 'A',
};

type Outcome = { draft: GoalDraft; problem: null } | { draft: null; problem: string };

const refuse = (problem: string): Outcome => ({ draft: null, problem });

export const draftOf = (form: GoalForm, today: string): Outcome => {
	const event = eventOf(form.event);
	const date = parseDay(form.date);
	const target = form.target.trim() ? parseClock(form.target) : null;
	if (!event) {
		return refuse('Pick the kind of goal.');
	}
	if (!date) {
		return refuse('Write the date as 18.04.2027.');
	}
	if (date < today) {
		return refuse('Pick a date that is still ahead.');
	}
	if (form.target.trim() && target === null) {
		return refuse('Write the target time as 1:40:00.');
	}
	return {
		problem: null,
		draft: {
			sport: form.sport,
			event: event.key,
			title: form.title.trim() || event.label,
			date,
			distanceM: event.metres,
			targetS: target,
			note: form.note.trim(),
			priority: form.priority,
		},
	};
};
