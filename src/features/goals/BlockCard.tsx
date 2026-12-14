import { blockWeeks, PHASE_FOCUS, type Phase } from '@core/block';
import Legend from '@/ui/Legend';
import SegmentBar from '@/ui/SegmentBar';
import Text from '@/ui/Text';
import { useTheme, type ColorName } from '@/ui/theme';

type BlockCardProps = {
	day: string;
	raceDay: string;
};

const PHASES: readonly { phase: Phase; name: string; tone: ColorName }[] = [
	{ phase: 'base', name: 'Base', tone: 'info' },
	{ phase: 'build', name: 'Build', tone: 'accent' },
	{ phase: 'peak', name: 'Peak', tone: 'over' },
	{ phase: 'taper', name: 'Taper', tone: 'ok' },
];

const BlockCard = ({ day, raceDay }: BlockCardProps) => {
	const theme = useTheme();
	const weeks = blockWeeks(day, raceDay);
	const now = weeks[0];
	if (!now || weeks.length < 2) {
		return null;
	}
	const counted = PHASES.map((row) => ({
		...row,
		weeks: weeks.filter((week) => week.phase === row.phase).length,
	})).filter((row) => row.weeks > 0);
	return (
		<>
			<Text variant="strong">
				This week is {now.phase}: {PHASE_FOCUS[now.phase]}
			</Text>
			<SegmentBar
				label={`Training block of ${weeks.length} weeks: ${counted.map((row) => `${row.name} ${row.weeks}`).join(', ')}`}
				segments={counted.map((row) => ({ key: row.phase, share: row.weeks, color: theme[row.tone] }))}
			/>
			<Legend
				items={counted.map((row) => ({
					label: `${row.name} ${row.weeks} ${row.weeks === 1 ? 'week' : 'weeks'}`,
					color: theme[row.tone],
				}))}
			/>
		</>
	);
};

export default BlockCard;
