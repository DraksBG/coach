import { StyleSheet, View } from 'react-native';
import Stat from '@/ui/Stat';
import { columnsFor, rowsOf } from '@/ui/statGrid';
import { space } from '@/ui/theme';
import { useWide } from '@/ui/useWide';

type StatsProps = {
	stats: readonly { value: string; label: string }[];
};

const Stats = ({ stats }: StatsProps) => {
	const columns = columnsFor(stats.length, useWide());
	return (
		<View style={styles.grid}>
			{rowsOf(stats, columns).map((row) => (
				<View key={row.map((stat) => stat.label).join()} style={styles.row}>
					{row.map((stat) => (
						<View key={stat.label} style={styles.cell}>
							<Stat value={stat.value} label={stat.label} />
						</View>
					))}
					{Array.from({ length: columns - row.length }, (_, index) => (
						<View key={index} style={styles.cell} />
					))}
				</View>
			))}
		</View>
	);
};

export default Stats;

const styles = StyleSheet.create({
	grid: { gap: space.lg },
	row: { flexDirection: 'row', gap: space.md },
	cell: { flex: 1, minWidth: 0 },
});
