import { eventsFor } from '@core/goal';
import { PLAN_SPORTS, type PlanSport } from '@core/plan';
import { useState } from 'react';
import type { GoalDraft } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import ErrorNote from '@/ui/ErrorNote';
import Field from '@/ui/Field';
import Text from '@/ui/Text';
import { draftOf, EMPTY_FORM, type GoalForm as Form } from '@/features/goals/draft';
import { SPORT_LOOK } from '@/features/sport/looks';

type GoalFormProps = {
	day: string;
	busy: boolean;
	onAdd: (goal: GoalDraft) => void;
};

const SPORTS = PLAN_SPORTS.map((key) => ({ key, label: SPORT_LOOK[key].label }));

const PRIORITIES = [
	{ key: 'A', label: 'A, main goal' },
	{ key: 'B', label: 'B, tune-up' },
	{ key: 'C', label: 'C, for training' },
] as const;

const GoalForm = ({ day, busy, onAdd }: GoalFormProps) => {
	const [form, setForm] = useState<Form>(EMPTY_FORM);
	const [problem, setProblem] = useState<string | null>(null);
	const set = (change: Partial<Form>) => setForm({ ...form, ...change });
	const events = eventsFor(form.sport).map((event) => ({ key: event.key, label: event.label }));
	const pickSport = (sport: PlanSport) => set({ sport, event: eventsFor(sport)[0]?.key ?? '' });
	const submit = () => {
		const outcome = draftOf(form, day);
		setProblem(outcome.problem);
		if (outcome.draft) {
			onAdd(outcome.draft);
			setForm(EMPTY_FORM);
		}
	};
	return (
		<Card>
			<Text variant="heading">New goal</Text>
			<Chips options={SPORTS} value={form.sport} onChange={pickSport} label="Sport" />
			<Chips options={events} value={form.event} onChange={(event) => set({ event })} label="Kind of goal" />
			<Chips
				options={PRIORITIES}
				value={form.priority}
				onChange={(priority) => set({ priority })}
				label="How much this goal matters"
			/>
			<Field
				label="Name, optional"
				value={form.title}
				onChangeText={(title) => set({ title })}
				placeholder="e.g. Sofia Marathon"
			/>
			<Field
				label="Date"
				value={form.date}
				onChangeText={(date) => set({ date })}
				placeholder="e.g. 18.04.2027"
				keyboardType="numbers-and-punctuation"
			/>
			<Field
				label="Target time, optional"
				value={form.target}
				onChangeText={(target) => set({ target })}
				placeholder="e.g. 1:40:00"
				keyboardType="numbers-and-punctuation"
			/>
			<Field
				label="Note, optional"
				value={form.note}
				onChangeText={(note) => set({ note })}
				placeholder="Why it matters, or the course"
			/>
			{problem ? <ErrorNote text={problem} /> : null}
			<Button label="Add goal" variant="primary" disabled={busy} onPress={submit} />
		</Card>
	);
};

export default GoalForm;
