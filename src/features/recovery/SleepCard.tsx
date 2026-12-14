import { bedtimeSpread, clock, sleepDebtMin, sleepPlan, stagesOf } from '@core/sleep';
import type { HealthDetail } from '@/data/types';
import Card from '@/ui/Card';
import { dayLabel, sleepTime } from '@/ui/format';
import Legend from '@/ui/Legend';
import SegmentBar from '@/ui/SegmentBar';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useTheme, type ColorName } from '@/ui/theme';

type SleepCardProps = {
	nights: readonly HealthDetail[];
};

const STAGE_TONE: Record<'deep' | 'light' | 'rem' | 'awake', ColorName> = {
	deep: 'info',
	light: 'accent',
	rem: 'ok',
	awake: 'over',
};

const REGULAR_MIN = 30;
const LOOSE_MIN = 60;

const spreadWords = (minutes: number) => {
	if (minutes <= REGULAR_MIN) {
		return 'very regular';
	}
	return minutes <= LOOSE_MIN ? 'fairly regular' : 'irregular, which costs sleep quality';
};

const debtWords = (minutes: number) =>
	minutes > 0 ? `${sleepTime(minutes * 60)} short of your need` : 'your need was met';

const SleepCard = ({ nights }: SleepCardProps) => {
	const theme = useTheme();
	const slept = nights.filter((night) => night.sleepS !== null);
	const last = slept.at(-1);
	if (!last || last.sleepS === null) {
		return null;
	}
	const stages = stagesOf(last);
	const plan = sleepPlan(slept);
	const spread = bedtimeSpread(slept);
	const debt = sleepDebtMin(last);
	return (
		<Card>
			<Text variant="heading">Last night</Text>
			<Stats
				stats={[
					{ value: sleepTime(last.sleepS), label: `Slept, ${dayLabel(last.date)}` },
					{ value: last.needMin === null ? '–' : sleepTime(last.needMin * 60), label: 'Needed' },
					{ value: last.sleepScore === null ? '–' : String(Math.round(last.sleepScore)), label: 'Score' },
				]}
			/>
			{stages.length ? (
				<>
					<SegmentBar
						label={`Sleep stages: ${stages.map((stage) => `${stage.label} ${sleepTime(stage.seconds)}`).join(', ')}`}
						segments={stages.map((stage) => ({
							key: stage.key,
							share: stage.seconds,
							color: theme[STAGE_TONE[stage.key]],
						}))}
					/>
					<Legend
						items={stages.map((stage) => ({
							label: `${stage.label} ${sleepTime(stage.seconds)}`,
							color: theme[STAGE_TONE[stage.key]],
						}))}
					/>
				</>
			) : null}
			{debt === null ? null : (
				<Text tone="muted">Against what Garmin said you needed, {debtWords(debt)}.</Text>
			)}
			{plan ? (
				<>
					<Text variant="heading">Tonight</Text>
					<Text>
						You need {sleepTime(plan.needMin * 60)}. In bed by {clock(plan.bedMin)} to wake at your usual{' '}
						{clock(plan.wakeMin)}.
					</Text>
				</>
			) : null}
			{spread === null ? null : (
				<Text tone="muted">
					Your bedtime moves by about {spread} minutes from night to night: {spreadWords(spread)}.
				</Text>
			)}
		</Card>
	);
};

export default SleepCard;
