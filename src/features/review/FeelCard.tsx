import { FEELS } from '@core/feel';
import { useState } from 'react';
import { keys } from '@/data/keys';
import type { Feedback } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import ErrorNote from '@/ui/ErrorNote';
import Field from '@/ui/Field';
import Text from '@/ui/Text';
import { useDataMutation } from '@/features/session/useDataMutation';

const OPTIONS = FEELS.map((label, index) => ({ key: String(index + 1), label }));

type FeelCardProps = {
	activityId: number;
	saved: Feedback | null;
};

const FeelCard = ({ activityId, saved }: FeelCardProps) => {
	const [feel, setFeel] = useState(saved ? String(saved.feel) : '');
	const [note, setNote] = useState(saved?.note ?? '');
	const save = useDataMutation(
		(data, entry: Feedback) => data.feedback.save(entry),
		[keys.feedback(activityId)],
	);
	const changed = feel !== String(saved?.feel ?? '') || note !== (saved?.note ?? '');
	return (
		<Card>
			<Text variant="heading">How did you feel?</Text>
			<Chips options={OPTIONS} value={feel} onChange={setFeel} label="How you felt, as on your Garmin" />
			<Text tone="muted">
				The same five choices your watch offers after a session. The coach reads it with the data.
			</Text>
			<Field
				label="Note for the coach"
				value={note}
				onChangeText={setNote}
				placeholder="Legs, sleep, weather or stress"
			/>
			{save.error ? <ErrorNote text={save.error.message} /> : null}
			<Button
				label={save.isPending ? 'Saving' : changed || !saved ? 'Save' : 'Saved'}
				variant="primary"
				disabled={!feel || !changed || save.isPending}
				onPress={() => save.mutate({ activityId, feel: Number(feel), note: note.trim() })}
			/>
		</Card>
	);
};

export default FeelCard;
