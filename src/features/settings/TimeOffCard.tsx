import { parseDay } from '@core/goal';
import { OFF_KINDS, offLabel, type OffKind } from '@core/timeOff';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { keys } from '@/data/keys';
import type { TimeOff, TimeOffDraft } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import ErrorNote from '@/ui/ErrorNote';
import Field from '@/ui/Field';
import { fullDate } from '@/ui/format';
import IconButton from '@/ui/IconButton';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { useDataMutation } from '@/features/session/useDataMutation';

type TimeOffCardProps = {
	periods: readonly TimeOff[];
};

const TimeOffCard = ({ periods }: TimeOffCardProps) => {
	const [kind, setKind] = useState<OffKind>('holiday');
	const [from, setFrom] = useState('');
	const [to, setTo] = useState('');
	const [problem, setProblem] = useState<string | null>(null);
	const add = useDataMutation((data, period: TimeOffDraft) => data.timeOff.add(period), [keys.timeOff]);
	const remove = useDataMutation((data, id: number) => data.timeOff.remove(id), [keys.timeOff]);
	const submit = () => {
		const fromDate = parseDay(from);
		const toDate = parseDay(to || from);
		const bad = !fromDate || !toDate || toDate < fromDate;
		setProblem(bad ? 'Write both dates as 20.12.2026, the last day not before the first.' : null);
		if (fromDate && toDate && !bad) {
			add.mutate({ fromDate, toDate, kind, note: '' });
			setFrom('');
			setTo('');
		}
	};
	return (
		<Card>
			<Text variant="heading">Time off</Text>
			<Text tone="muted">{OFF_KINDS.find((row) => row.key === kind)?.means}.</Text>
			<Chips options={OFF_KINDS} value={kind} onChange={setKind} label="Kind of time off" />
			<Field label="First day" value={from} onChangeText={setFrom} placeholder="e.g. 20.12.2026" />
			<Field label="Last day" value={to} onChangeText={setTo} placeholder="e.g. 27.12.2026" />
			{problem ? <ErrorNote text={problem} /> : null}
			{(add.error ?? remove.error) ? <ErrorNote text={(add.error ?? remove.error)?.message ?? ''} /> : null}
			<Button label="Add time off" disabled={add.isPending} onPress={submit} />
			<Rows>
				{periods.map((period) => (
					<View key={period.id} style={styles.row}>
						<View style={styles.half}>
							<Text variant="strong">{offLabel(period.kind)}</Text>
							<Text variant="small" tone="muted">
								{fullDate(period.fromDate)} to {fullDate(period.toDate)}
							</Text>
						</View>
						<IconButton
							icon="close"
							label={`Remove ${offLabel(period.kind)} from ${fullDate(period.fromDate)}`}
							onPress={() => remove.mutate(period.id)}
						/>
					</View>
				))}
			</Rows>
		</Card>
	);
};

export default TimeOffCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	half: { flex: 1, minWidth: 0, gap: space.xxs },
});
