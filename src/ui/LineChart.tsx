import { StyleSheet, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { linePoints, pointAt } from '@/ui/chart';
import Readout from '@/ui/Readout';
import { radius, size, space, useTheme } from '@/ui/theme';
import { useScrub } from '@/ui/useScrub';

export type Line = { key: string; name: string; values: readonly number[]; color: string; dashed?: boolean };

type LineChartProps = {
	lines: readonly Line[];
	labels: readonly string[];
	show: (value: number) => string;
	label: string;
};

const WIDTH = 300;
const PAD = 4;
const DOT = space.sm;

const LineChart = ({ lines, labels, show, label }: LineChartProps) => {
	const theme = useTheme();
	const scrub = useScrub(labels.length, 'point');
	const all = lines.flatMap((line) => line.values);
	const min = Math.min(...all) - PAD;
	const max = Math.max(...all) + PAD;
	const at = scrub.index;
	const single = lines.length === 1;
	const read = (line: Line, index: number) =>
		`${single ? '' : `${line.name} `}${show(line.values[index] ?? 0)}`;
	return (
		<View style={styles.chart}>
			<Readout
				text={at === null ? null : `${labels[at] ?? ''}: ${lines.map((line) => read(line, at)).join(', ')}`}
				hint="Touch the chart to read a day"
			/>
			<View onLayout={scrub.onLayout}>
				<Svg
					width="100%"
					height={size.chart}
					viewBox={`0 0 ${WIDTH} ${size.chart}`}
					preserveAspectRatio="none"
					role="img"
					aria-label={label}
				>
					{lines.map((line) => (
						<Polyline
							key={line.key}
							points={linePoints(line.values, min, max, WIDTH, size.chart)}
							fill="none"
							stroke={line.color}
							strokeWidth={2}
							strokeLinejoin="round"
							strokeDasharray={line.dashed ? '5 4' : undefined}
							vectorEffect="non-scaling-stroke"
						/>
					))}
				</Svg>
				{at === null
					? null
					: lines.map((line) => {
							const { x, y } = pointAt(line.values, at, min, max, scrub.width, size.chart);
							return (
								<View key={line.key} pointerEvents="none" style={StyleSheet.absoluteFill}>
									<View style={[styles.rule, { left: x, backgroundColor: theme.line }]} />
									<View
										style={[
											styles.dot,
											{
												left: x - DOT / 2,
												top: y - DOT / 2,
												backgroundColor: line.color,
												borderColor: theme.surface,
											},
										]}
									/>
								</View>
							);
						})}
				<View style={StyleSheet.absoluteFill} {...scrub.touch} />
			</View>
		</View>
	);
};

export default LineChart;

const styles = StyleSheet.create({
	chart: { gap: space.xs },
	rule: { position: 'absolute', top: 0, bottom: 0, width: 1 },
	dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: radius.round, borderWidth: 1 },
});
