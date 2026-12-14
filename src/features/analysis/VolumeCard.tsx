import { PLAN_SPORTS } from '@core/plan';
import { StyleSheet, View } from 'react-native';
import BarChart from '@/ui/BarChart';
import Card from '@/ui/Card';
import { fullDate, hours, km, monthLabel } from '@/ui/format';
import Legend from '@/ui/Legend';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useTheme } from '@/ui/theme';
import type { Range, volumeView } from '@/features/analysis/volumeView';
import { SPORT_LOOK } from '@/features/sport/looks';

type VolumeCardProps = {
	range: Range;
	volume: ReturnType<typeof volumeView>;
};

const BUCKET_LABEL: Record<Range['bucket'], (start: string) => string> = {
	week: (start) => `Week of ${fullDate(start)}`,
	month: (start) => monthLabel(start.slice(0, 7)),
};

const against = (now: number, before: number, label: string) => {
	if (!before) {
		return `Nothing recorded in the ${label.toLowerCase()} before.`;
	}
	const change = Math.round((now / before - 1) * 100);
	return `${change >= 0 ? '+' : '−'}${Math.abs(change)}% time against the ${label.toLowerCase()} before.`;
};

const VolumeCard = ({ range, volume }: VolumeCardProps) => {
	const theme = useTheme();
	const { total, prior, buckets, bySport } = volume;
	return (
		<Card>
			<Text variant="heading">Training time</Text>
			<Text variant="display">{hours(total.seconds)}</Text>
			{prior ? <Text tone="muted">{against(total.seconds, prior.seconds, range.label)}</Text> : null}
			<BarChart
				label={`Training time per ${range.bucket}, ${buckets.length} ${range.bucket}s`}
				bars={buckets.map((bucket) => PLAN_SPORTS.map((sport) => bucket.sports[sport]?.seconds ?? 0))}
				colors={PLAN_SPORTS.map((sport) => theme[SPORT_LOOK[sport].tone])}
				names={PLAN_SPORTS.map((sport) => SPORT_LOOK[sport].label)}
				labels={buckets.map((bucket) => BUCKET_LABEL[range.bucket](bucket.week))}
				show={hours}
			/>
			<View style={styles.axis}>
				<Text variant="tiny" tone="muted">
					{fullDate(buckets[0]?.week ?? volume.from)}
				</Text>
				<Text variant="tiny" tone="muted">
					per {range.bucket}
				</Text>
				<Text variant="tiny" tone="muted">
					{fullDate(buckets.at(-1)?.week ?? volume.from)}
				</Text>
			</View>
			<Legend
				items={bySport.map(({ sport, total: sum }) => ({
					label: `${SPORT_LOOK[sport].label} ${hours(sum.seconds)}`,
					color: theme[SPORT_LOOK[sport].tone],
				}))}
			/>
			<Stats
				stats={[
					{ value: String(total.sessions), label: 'Sessions' },
					{ value: km(total.metres), label: 'Distance' },
					{ value: String(Math.round(total.load)), label: 'Load' },
				]}
			/>
		</Card>
	);
};

export default VolumeCard;

const styles = StyleSheet.create({
	axis: { flexDirection: 'row', justifyContent: 'space-between' },
});
