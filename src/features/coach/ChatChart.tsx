import type { ChartSpec } from '@core/coach/chart';
import { StyleSheet, View } from 'react-native';
import BarChart from '@/ui/BarChart';
import Legend from '@/ui/Legend';
import LineChart from '@/ui/LineChart';
import Text from '@/ui/Text';
import { space, useTheme } from '@/ui/theme';

type ChatChartProps = {
	chart: ChartSpec;
};

const rounded = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1));

const ChatChart = ({ chart }: ChatChartProps) => {
	const theme = useTheme();
	const colors = [theme.accent, theme.ok, theme.over];
	const show = (value: number) => `${rounded(value)}${chart.unit ? ` ${chart.unit}` : ''}`;
	const label = `${chart.title}: ${chart.series.map((row) => row.name).join(', ')}, ${chart.labels.length} points`;
	return (
		<View style={styles.chart}>
			<Text variant="strong">{chart.title}</Text>
			{chart.kind === 'bar' ? (
				<BarChart
					label={label}
					bars={chart.labels.map((_, index) => chart.series.map((row) => row.values[index] ?? 0))}
					colors={colors}
					names={chart.series.map((row) => row.name)}
					labels={chart.labels}
					show={show}
				/>
			) : (
				<LineChart
					label={label}
					labels={chart.labels}
					show={show}
					lines={chart.series.map((row, index) => ({
						key: `${index}`,
						name: row.name,
						values: row.values,
						color: colors[index] ?? theme.accent,
					}))}
				/>
			)}
			{chart.series.length > 1 ? (
				<Legend
					items={chart.series.map((row, index) => ({
						label: row.name,
						color: colors[index] ?? theme.accent,
					}))}
				/>
			) : null}
		</View>
	);
};

export default ChatChart;

const styles = StyleSheet.create({
	chart: { alignSelf: 'stretch', gap: space.sm, paddingVertical: space.sm },
});
