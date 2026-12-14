import { parseClock } from '@core/goal';
import { useState } from 'react';
import { keys } from '@/data/keys';
import type { Settings } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import ErrorNote from '@/ui/ErrorNote';
import Field from '@/ui/Field';
import { duration } from '@/ui/format';
import Text from '@/ui/Text';
import { useDataMutation } from '@/features/session/useDataMutation';

type PreferencesCardProps = {
	saved: Settings;
};

const numbered = (from: number, to: number) =>
	Array.from({ length: to - from + 1 }, (_, i) => ({ key: String(from + i), label: String(from + i) }));

const DAYS = numbered(2, 7);
const STRENGTH = numbered(0, 3);
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => ({
	key: String(i + 1),
	label,
}));

const PreferencesCard = ({ saved }: PreferencesCardProps) => {
	const [draft, setDraft] = useState(saved);
	const [five, setFive] = useState(saved.race5kS ? duration(saved.race5kS) : '');
	const [problem, setProblem] = useState<string | null>(null);
	const save = useDataMutation((data, next: Settings) => data.settings.save(next), [keys.settings]);
	const set = (change: Partial<Settings>) => setDraft({ ...draft, ...change });
	const submit = () => {
		const seconds = five.trim() ? parseClock(five) : null;
		const bad = five.trim() !== '' && (seconds === null || seconds < 600 || seconds > 3600);
		setProblem(bad ? 'Write the 5 km time as 24:30, between 10 and 60 minutes.' : null);
		if (!bad) {
			save.mutate({ ...draft, race5kS: seconds });
		}
	};
	return (
		<Card>
			<Text variant="heading">Training preferences</Text>
			<Text tone="muted">The coach plans your weeks inside these.</Text>
			<Text variant="small" tone="muted">
				Training days a week
			</Text>
			<Chips
				options={DAYS}
				value={String(draft.daysPerWeek)}
				onChange={(key) => set({ daysPerWeek: Number(key) })}
				label="Training days a week"
			/>
			<Text variant="small" tone="muted">
				Day for the long session
			</Text>
			<Chips
				options={WEEKDAYS}
				value={String(draft.longDay)}
				onChange={(key) => set({ longDay: Number(key) })}
				label="Day for the long session"
			/>
			<Text variant="small" tone="muted">
				Strength sessions a week
			</Text>
			<Chips
				options={STRENGTH}
				value={String(draft.strengthPerWeek)}
				onChange={(key) => set({ strengthPerWeek: Number(key) })}
				label="Strength sessions a week"
			/>
			<Field
				label="Current 5 km time, optional"
				value={five}
				onChangeText={setFive}
				placeholder="e.g. 24:30"
				keyboardType="numbers-and-punctuation"
			/>
			<Text variant="small" tone="muted">
				Leave it empty and the coach uses your recent runs.
			</Text>
			{problem ? <ErrorNote text={problem} /> : null}
			{save.error ? <ErrorNote text={save.error.message} /> : null}
			<Button
				variant="primary"
				label={save.isPending ? 'Saving' : save.isSuccess ? 'Saved' : 'Save preferences'}
				disabled={save.isPending}
				onPress={submit}
			/>
		</Card>
	);
};

export default PreferencesCard;
