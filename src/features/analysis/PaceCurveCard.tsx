import { daysBefore } from '@core/days';
import { paceCurve } from '@core/records';
import { sportFamily } from '@core/plan';
import { StyleSheet, View } from 'react-native';
import type { ActivityDetail } from '@/data/types';
import Card from '@/ui/Card';
import { duration } from '@/ui/format';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type PaceCurveCardProps = {
	details: readonly ActivityDetail[];
	day: string;
};

const YEAR = 365;

const MARKS: readonly (readonly [number, string])[] = [
	[1000, '1 km'],
	[5000, '5 km'],
	[10000, '10 km'],
	[21097.5, 'Half marathon'],
	[42195, 'Marathon'],
];

const shown = (seconds: number | null) => (seconds === null ? '–' : duration(seconds));

const change = (now: number | null, before: number | null) => {
	if (now === null || before === null || now === before) {
		return '';
	}
	return now < before ? `${duration(before - now)} faster` : `${duration(now - before)} slower`;
};

const PaceCurveCard = ({ details, day }: PaceCurveCardProps) => {
	const efforts = details
		.filter((run) => sportFamily(run.sport) === 'running')
		.map((run) => ({
			date: run.localDate,
			bests: [
				[1000, run.best1kS],
				[5000, run.best5kS],
				[10000, run.best10kS],
				[21097.5, run.bestHalfS],
				[42195, run.bestMarathonS],
			] as const,
		}));
	const now = paceCurve(efforts, daysBefore(day, YEAR - 1), day);
	const before = paceCurve(efforts, daysBefore(day, 2 * YEAR - 1), daysBefore(day, YEAR));
	const rows = MARKS.map(([metres, label]) => ({
		label,
		now: now.find((point) => point.metres === metres)?.seconds ?? null,
		before: before.find((point) => point.metres === metres)?.seconds ?? null,
	})).filter((row) => row.now !== null || row.before !== null);
	if (!rows.length) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Best efforts by season</Text>
			<View style={styles.row}>
				<View style={styles.label} />
				<View style={styles.cell}>
					<Text variant="small" tone="muted">
						Last 12 months
					</Text>
				</View>
				<View style={styles.cell}>
					<Text variant="small" tone="muted">
						Year before
					</Text>
				</View>
			</View>
			{rows.map((row) => (
				<View key={row.label} style={styles.row}>
					<View style={styles.label}>
						<Text>{row.label}</Text>
						<Text variant="small" tone="muted">
							{change(row.now, row.before)}
						</Text>
					</View>
					<View style={styles.cell}>
						<Text variant="strong">{shown(row.now)}</Text>
					</View>
					<View style={styles.cell}>
						<Text>{shown(row.before)}</Text>
					</View>
				</View>
			))}
			<Text tone="muted">Fastest stretch of each distance inside any run, not only races.</Text>
		</Card>
	);
};

export default PaceCurveCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
	label: { flex: 1.3, minWidth: 0, gap: space.xxs },
	cell: { flex: 1, minWidth: 0, alignItems: 'flex-end' },
});
