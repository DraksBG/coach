import { daysBefore } from '@core/days';
import { HABITS, habitEffects } from '@core/habits';
import { keys } from '@/data/keys';
import type { HealthDetail } from '@/data/types';
import Card from '@/ui/Card';
import Checks from '@/ui/Checks';
import ErrorNote from '@/ui/ErrorNote';
import { signed } from '@/ui/format';
import Text from '@/ui/Text';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

type HabitCardProps = {
	day: string;
	nights: readonly HealthDetail[];
};

const LOOK_BACK_DAYS = 90;

const labelOf = (habit: string) => HABITS.find((row) => row.key === habit)?.label ?? habit;

const effectWords = (hrv: number | null, sleep: number | null) =>
	[hrv === null ? '' : `HRV ${signed(hrv)} ms`, sleep === null ? '' : `sleep score ${signed(sleep)}`]
		.filter(Boolean)
		.join(', ');

const HabitCard = ({ day, nights }: HabitCardProps) => {
	const from = daysBefore(day, LOOK_BACK_DAYS);
	const entries = useDataQuery(keys.habits, (data) => data.habits.since(from)).data ?? [];
	const set = useDataMutation(
		(data, change: { habit: string; on: boolean }) => data.habits.set(day, change.habit, change.on),
		[keys.habits],
	);
	const effects = habitEffects(entries, nights);
	return (
		<Card>
			<Text variant="heading">Habits today</Text>
			<Text tone="muted">
				Mark what applied today. After a few days each one shows what it does to your night.
			</Text>
			<Checks
				label="Habits today"
				options={HABITS}
				values={entries.filter((entry) => entry.date === day).map((entry) => entry.habit)}
				onToggle={(habit, on) => set.mutate({ habit, on })}
			/>
			{set.error ? <ErrorNote text={set.error.message} /> : null}
			{effects.map((effect) => (
				<Text key={effect.habit}>
					{labelOf(effect.habit)}: {effectWords(effect.hrv, effect.sleep)} the morning after, over{' '}
					{effect.days} days.
				</Text>
			))}
			{effects.length ? (
				<Text variant="small" tone="muted">
					A pattern in your own readings, compared with mornings without the habit. Other things change too.
				</Text>
			) : null}
		</Card>
	);
};

export default HabitCard;
