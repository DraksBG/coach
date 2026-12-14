import type { DayLoad } from '@core/load';
import { StyleSheet, View } from 'react-native';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import { fullDate, signed } from '@/ui/format';
import Legend from '@/ui/Legend';
import LineChart from '@/ui/LineChart';
import Text from '@/ui/Text';
import { useTheme } from '@/ui/theme';
import { formNote } from '@/features/today/formNote';

type FormCardProps = {
	days: readonly DayLoad[];
	period: string;
};

const FormCard = ({ days, period }: FormCardProps) => {
	const theme = useTheme();
	const last = days.at(-1);
	if (!last) {
		return <Empty text="Your fitness and fatigue show here after your first synced workouts." />;
	}
	const fitness = Math.round(last.fitness);
	const fatigue = Math.round(last.fatigue);
	return (
		<Card>
			<View style={styles.head}>
				<Text variant="heading">Form {signed(last.form)}</Text>
				<Text variant="small" tone="muted">
					{period}
				</Text>
			</View>
			<Text tone="muted">{formNote(days)}</Text>
			<LineChart
				label={`Fitness ${fitness} and fatigue ${fatigue}, ${period.toLowerCase()}`}
				labels={days.map((day) => fullDate(day.date))}
				show={(value) => String(Math.round(value))}
				lines={[
					{ key: 'fitness', name: 'Fitness', values: days.map((day) => day.fitness), color: theme.info },
					{
						key: 'fatigue',
						name: 'Fatigue',
						values: days.map((day) => day.fatigue),
						color: theme.warn,
						dashed: true,
					},
				]}
			/>
			<Legend
				items={[
					{ label: `Fitness ${fitness}`, color: theme.info },
					{ label: `Fatigue ${fatigue}`, color: theme.warn },
				]}
			/>
		</Card>
	);
};

export default FormCard;

const styles = StyleSheet.create({
	head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
