import type { Readiness } from '@core/readiness';
import { StyleSheet, View } from 'react-native';
import type { HealthDay } from '@/data/types';
import { dayLabel, sleepTime } from '@/ui/format';
import Glass from '@/ui/Glass';
import Ring from '@/ui/Ring';
import Stat from '@/ui/Stat';
import Text from '@/ui/Text';
import { radius, space, useTheme } from '@/ui/theme';
import { BAND_LOOK, IN_RANGE, LIMITER_TEXT } from '@/features/today/readinessLooks';

type ReadinessHeroProps = {
	readiness: Readiness | null;
	night: HealthDay | null;
};

const FULL = 100;

const shown = (value: number | null, show: (value: number) => string) => (value === null ? '–' : show(value));

const vitalsOf = (night: HealthDay) => [
	{ value: shown(night.sleepS, sleepTime), label: 'Sleep' },
	{ value: shown(night.hrvMs, (v) => `${Math.round(v)} ms`), label: 'HRV' },
	{ value: shown(night.restingHr, (v) => `${Math.round(v)} bpm`), label: 'Resting HR' },
];

const ReadinessHero = ({ readiness, night }: ReadinessHeroProps) => {
	const theme = useTheme();
	const look = readiness ? BAND_LOOK[readiness.band] : null;
	return (
		<View style={styles.hero}>
			{readiness && look ? (
				<View style={styles.score}>
					<Ring progress={readiness.score / FULL} color={theme[look.tone]}>
						<Text variant="display">{readiness.score}</Text>
					</Ring>
					<View style={styles.words}>
						<Text variant="small" tone={look.tone}>
							Readiness{night ? `, ${dayLabel(night.date)}` : ''}
						</Text>
						<Text variant="heading">{look.title}</Text>
						<Text tone="muted">{readiness.limiter ? LIMITER_TEXT[readiness.limiter] : IN_RANGE}</Text>
					</View>
				</View>
			) : (
				<View style={styles.words}>
					<Text variant="heading">Readiness</Text>
					<Text tone="muted">
						No reading from last night yet. It appears after your watch has synced the night.
					</Text>
				</View>
			)}
			{night ? (
				<View style={styles.vitals}>
					{vitalsOf(night).map((vital) => (
						<Glass key={vital.label} style={styles.vital}>
							<Stat value={vital.value} label={vital.label} />
						</Glass>
					))}
				</View>
			) : null}
		</View>
	);
};

export default ReadinessHero;

const styles = StyleSheet.create({
	hero: { gap: space.lg, paddingVertical: space.sm },
	score: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
	words: { flex: 1, minWidth: 0, gap: space.xs },
	vitals: { flexDirection: 'row', gap: space.sm },
	vital: {
		flex: 1,
		minWidth: 0,
		borderRadius: radius.md,
		paddingVertical: space.md,
		paddingHorizontal: space.md,
	},
});
