import { exerciseNames, lastSession, setLine } from '@core/strength';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SetDraft, StrengthSet } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import Field from '@/ui/Field';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type AddSetProps = {
	day: string;
	sets: readonly StrengthSet[];
	busy: boolean;
	onAdd: (set: SetDraft) => void;
};

const QUICK = 8;

const numberOf = (text: string) => Number(text.replace(',', '.'));

const AddSet = ({ day, sets, busy, onAdd }: AddSetProps) => {
	const [exercise, setExercise] = useState('');
	const [reps, setReps] = useState('');
	const [weight, setWeight] = useState('');
	const names = exerciseNames(sets).slice(0, QUICK);
	const before = lastSession(sets, exercise, day);
	const valid = exercise.trim().length > 0 && numberOf(reps) >= 1 && numberOf(weight || '0') >= 0;
	return (
		<Card>
			<Text variant="heading">Add a set</Text>
			{names.length ? (
				<Chips
					options={names.map((name) => ({ key: name, label: name }))}
					value={exercise}
					onChange={setExercise}
					label="Recent exercises"
				/>
			) : null}
			<Field label="Exercise" value={exercise} onChangeText={setExercise} placeholder="e.g. Squat" />
			<View style={styles.row}>
				<View style={styles.half}>
					<Field
						label="Reps"
						value={reps}
						onChangeText={setReps}
						keyboardType="number-pad"
						placeholder="e.g. 8"
					/>
				</View>
				<View style={styles.half}>
					<Field
						label="Weight, kg"
						value={weight}
						onChangeText={setWeight}
						keyboardType="decimal-pad"
						placeholder="e.g. 20"
					/>
				</View>
			</View>
			<Text variant="small" tone="muted">
				Leave the weight empty for bodyweight exercises.
			</Text>
			{before.length ? (
				<Text tone="muted">
					Last time, {before[0]?.date}: {before.map(setLine).join(', ')}
				</Text>
			) : null}
			<Button
				label="Add set"
				variant="primary"
				disabled={!valid || busy}
				onPress={() =>
					onAdd({
						date: day,
						exercise: exercise.trim(),
						reps: Math.round(numberOf(reps)),
						weightKg: numberOf(weight || '0'),
					})
				}
			/>
		</Card>
	);
};

export default AddSet;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', gap: space.md },
	half: { flex: 1 },
});
