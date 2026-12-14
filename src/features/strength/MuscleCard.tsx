import { muscleLoad, type MuscleState } from '@core/muscles';
import type { LoggedSet } from '@core/strength';
import { StyleSheet, View } from 'react-native';
import BarChart from '@/ui/BarChart';
import Card from '@/ui/Card';
import { fullDate } from '@/ui/format';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space, useTheme } from '@/ui/theme';

type MuscleCardProps = {
	sets: readonly LoggedSet[];
	day: string;
};

const STATE_WORDS: Record<MuscleState, string> = {
	rest: 'Worked in the last two days: let it recover',
	ready: 'Recovered and ready',
	due: 'Not trained for over a week',
};

const sets = (count: number) => `${count} ${count === 1 ? 'set' : 'sets'}`;

const MuscleCard = ({ sets: logged, day }: MuscleCardProps) => {
	const theme = useTheme();
	const load = muscleLoad(logged, day);
	if (!load.some((row) => row.last !== null)) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Muscle load this week</Text>
			{load.some((row) => row.sets > 0) ? (
				<BarChart
					label={`Sets per muscle group in the last 7 days: ${load.map((row) => `${row.muscle} ${row.sets}`).join(', ')}`}
					bars={load.map((row) => [row.sets])}
					colors={[theme.accent]}
					names={['Sets']}
					labels={load.map((row) => row.muscle)}
					show={sets}
				/>
			) : null}
			<Rows>
				{load.map((row) => (
					<View key={row.muscle} style={styles.row}>
						<View style={styles.name}>
							<Text variant="strong">{row.muscle}</Text>
						</View>
						<View style={styles.state}>
							<Text tone={row.state === 'ready' ? 'ink' : 'muted'}>{STATE_WORDS[row.state]}</Text>
							<Text variant="small" tone="muted">
								{row.last ? `Last ${fullDate(row.last)}, ${sets(row.sets)} this week` : 'Nothing logged yet'}
							</Text>
						</View>
					</View>
				))}
			</Rows>
			<Text variant="small" tone="muted">
				Read from exercise names in your log, so name them the usual way.
			</Text>
		</Card>
	);
};

export default MuscleCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', gap: space.md },
	name: { width: 96 },
	state: { flex: 1, minWidth: 0, gap: space.xxs },
});
