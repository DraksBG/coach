import { parseDay } from '@core/goal';
import { adaptDays, tripAdvice, tripPhase } from '@core/travel';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { keys } from '@/data/keys';
import type { TripDraft } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import ErrorNote from '@/ui/ErrorNote';
import Field from '@/ui/Field';
import { fullDate } from '@/ui/format';
import IconButton from '@/ui/IconButton';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

type TripCardProps = {
	day: string;
	manage?: boolean;
};

const shiftOf = (text: string): number | null => {
	const hours = Number(text.trim().replace('+', ''));
	return text.trim() && Number.isInteger(hours) && hours >= -12 && hours <= 14 ? hours : null;
};

const TripCard = ({ day, manage = false }: TripCardProps) => {
	const trips = useDataQuery(keys.trips, (data) => data.trips.all()).data ?? [];
	const add = useDataMutation((data, trip: TripDraft) => data.trips.add(trip), [keys.trips]);
	const remove = useDataMutation((data, id: number) => data.trips.remove(id), [keys.trips]);
	const [form, setForm] = useState({ place: '', from: '', to: '', shift: '' });
	const [problem, setProblem] = useState<string | null>(null);
	const phase = tripPhase(trips, day);
	if (!manage && !phase) {
		return null;
	}
	const submit = () => {
		const fromDate = parseDay(form.from);
		const toDate = parseDay(form.to || form.from);
		const shiftH = shiftOf(form.shift);
		const bad = !fromDate || !toDate || toDate < fromDate || shiftH === null;
		setProblem(bad ? 'Write the dates as 20.12.2026 and the time difference in hours, like +2 or -5.' : null);
		if (fromDate && toDate && shiftH !== null && !bad) {
			add.mutate({ fromDate, toDate, shiftH, place: form.place.trim() });
			setForm({ place: '', from: '', to: '', shift: '' });
		}
	};
	return (
		<Card>
			<Text variant="heading">Travel</Text>
			{phase ? (
				<>
					<Text variant="strong">
						Day {phase.day} of {phase.days} adapting{phase.trip.place ? ` in ${phase.trip.place}` : ''}
					</Text>
					{tripAdvice(phase.trip.shiftH).map((line) => (
						<Text key={line} tone="muted">
							{line}
						</Text>
					))}
				</>
			) : (
				<Text tone="muted">Add a trip across time zones and the coach eases the first days there.</Text>
			)}
			{manage ? (
				<>
					<Field
						label="Place, optional"
						value={form.place}
						onChangeText={(place) => setForm({ ...form, place })}
						placeholder="e.g. Hurghada"
					/>
					<Field
						label="Arrive"
						value={form.from}
						onChangeText={(from) => setForm({ ...form, from })}
						placeholder="e.g. 20.12.2026"
					/>
					<Field
						label="Leave"
						value={form.to}
						onChangeText={(to) => setForm({ ...form, to })}
						placeholder="e.g. 27.12.2026"
					/>
					<Field
						label="Hours ahead (+) or behind (-) home"
						value={form.shift}
						onChangeText={(shift) => setForm({ ...form, shift })}
						placeholder="e.g. +2"
					/>
					{problem ? <ErrorNote text={problem} /> : null}
					{(add.error ?? remove.error) ? (
						<ErrorNote text={(add.error ?? remove.error)?.message ?? ''} />
					) : null}
					<Button label="Add trip" disabled={add.isPending} onPress={submit} />
					<Rows>
						{trips.map((trip) => (
							<View key={trip.id} style={styles.row}>
								<View style={styles.half}>
									<Text variant="strong">{trip.place || 'Trip'}</Text>
									<Text variant="small" tone="muted">
										{fullDate(trip.fromDate)} to {fullDate(trip.toDate)}, {trip.shiftH >= 0 ? '+' : '−'}
										{Math.abs(trip.shiftH)} h, {adaptDays(trip.shiftH)} days to adapt
									</Text>
								</View>
								<IconButton
									icon="close"
									label={`Remove trip from ${fullDate(trip.fromDate)}`}
									onPress={() => remove.mutate(trip.id)}
								/>
							</View>
						))}
					</Rows>
				</>
			) : null}
		</Card>
	);
};

export default TripCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	half: { flex: 1, minWidth: 0, gap: space.xxs },
});
