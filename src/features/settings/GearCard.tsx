import { daysBefore } from '@core/days';
import { DEFAULT_LIMIT_KM, gearKm, wearOf, type Wear } from '@core/gear';
import type { PlanSport } from '@core/plan';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { keys } from '@/data/keys';
import type { Gear, GearDraft } from '@/data/types';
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
import { today } from '@/features/session/today';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

const KINDS: readonly { key: PlanSport; label: string }[] = [
	{ key: 'running', label: 'Running shoes' },
	{ key: 'cycling', label: 'Bike' },
];

const WEAR_WORDS: Record<Wear, string> = {
	fine: '',
	soon: 'Close to its limit: look for a replacement.',
	replace: 'Past its limit: replace it.',
};

const FAR_BACK_DAYS = 3650;

const GearCard = () => {
	const day = today();
	const items = useDataQuery(keys.gear, (data) => data.gear.all()).data ?? [];
	const first = items.map((item) => item.startedOn).sort()[0] ?? day;
	const since = first < daysBefore(day, FAR_BACK_DAYS) ? daysBefore(day, FAR_BACK_DAYS) : first;
	const used = useDataQuery(keys.activities(since), (data) => data.activities.since(since)).data ?? [];
	const add = useDataMutation((data, item: GearDraft) => data.gear.add(item), [keys.gear]);
	const retire = useDataMutation((data, id: number) => data.gear.retire(id, day), [keys.gear]);
	const [kind, setKind] = useState<PlanSport>('running');
	const [name, setName] = useState('');
	const [startKm, setStartKm] = useState('');
	const submit = () => {
		const km = Number(startKm.trim() || '0');
		if (name.trim() && Number.isFinite(km) && km >= 0) {
			add.mutate({
				name: name.trim(),
				sport: kind,
				startedOn: day,
				startKm: km,
				limitKm: DEFAULT_LIMIT_KM[kind],
			});
			setName('');
			setStartKm('');
		}
	};
	const line = (item: Gear) => {
		const km = gearKm(item, used);
		return { km, wear: wearOf(km, item.limitKm) };
	};
	return (
		<Card>
			<Text variant="heading">Gear</Text>
			<Text tone="muted">
				Kilometres count from the day you add an item, for every session of its sport, until you retire it.
			</Text>
			<Rows>
				{items
					.filter((item) => item.retiredOn === null)
					.map((item) => {
						const { km, wear } = line(item);
						return (
							<View key={item.id} style={styles.row}>
								<View style={styles.text}>
									<Text variant="strong">{item.name}</Text>
									<Text variant="small" tone="muted">
										{km} km{item.limitKm ? ` of ${item.limitKm}` : ''}, since {fullDate(item.startedOn)}
									</Text>
									{WEAR_WORDS[wear] ? <Text tone="over">{WEAR_WORDS[wear]}</Text> : null}
								</View>
								<IconButton
									icon="close"
									label={`Retire ${item.name}`}
									onPress={() => retire.mutate(item.id)}
								/>
							</View>
						);
					})}
			</Rows>
			<Chips options={KINDS} value={kind} onChange={setKind} label="Kind of gear" />
			<Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Daily trainers" />
			<Field
				label="Kilometres already on it"
				value={startKm}
				onChangeText={setStartKm}
				placeholder="e.g. 120"
				keyboardType="numeric"
			/>
			{(add.error ?? retire.error) ? <ErrorNote text={(add.error ?? retire.error)?.message ?? ''} /> : null}
			<Button label="Add gear" disabled={add.isPending || !name.trim()} onPress={submit} />
		</Card>
	);
};

export default GearCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0, gap: space.xxs },
});
