import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { barRects } from '@/ui/chart';
import Readout from '@/ui/Readout';
import { size, space } from '@/ui/theme';
import { useScrub } from '@/ui/useScrub';

type BarChartProps = {
	bars: readonly (readonly number[])[];
	colors: readonly string[];
	names: readonly string[];
	labels: readonly string[];
	show: (value: number) => string;
	label: string;
};

const WIDTH = 300;
const GAP = 3;
const DIMMED = 0.35;

const BarChart = ({ bars, colors, names, labels, show, label }: BarChartProps) => {
	const scrub = useScrub(bars.length, 'bar');
	const max = Math.max(...bars.map((parts) => parts.reduce((sum, value) => sum + value, 0)), 0);
	const at = scrub.index;
	const parts = (bars[at ?? -1] ?? []).flatMap((value, part) =>
		value > 0 ? [`${names[part] ?? ''} ${show(value)}`] : [],
	);
	return (
		<View style={styles.chart}>
			<Readout
				text={at === null ? null : `${labels[at] ?? ''}: ${parts.join(', ') || 'nothing recorded'}`}
				hint="Touch a bar to read it"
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
					{barRects(bars, max, WIDTH, size.chart, GAP).map((rect) => (
						<Rect
							key={`${rect.bar}-${rect.part}`}
							x={rect.x}
							y={rect.y}
							width={rect.width}
							height={rect.height}
							fill={colors[rect.part]}
							opacity={at === null || at === rect.bar ? 1 : DIMMED}
						/>
					))}
				</Svg>
				<View style={StyleSheet.absoluteFill} {...scrub.touch} />
			</View>
		</View>
	);
};

export default BarChart;

const styles = StyleSheet.create({
	chart: { gap: space.xs },
});
