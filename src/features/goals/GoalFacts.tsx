import { eventOf, isRace, weeksUntil } from '@core/goal';
import type { Goal } from '@/data/types';
import { duration, fullDate } from '@/ui/format';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import BlockCard from '@/features/goals/BlockCard';
import ForecastNote from '@/features/goals/ForecastNote';
import RacePlan from '@/features/goals/RacePlan';
import { usePrediction } from '@/features/goals/usePrediction';

type GoalFactsProps = {
	goal: Goal;
	day: string;
};

const gapText = (predicted: number, target: number) =>
	predicted <= target
		? `On track: ${duration(target - predicted)} inside your target`
		: `${duration(predicted - target)} to find before race day`;

const GoalFacts = ({ goal, day }: GoalFactsProps) => {
	const running = goal.sport === 'running' ? goal.distanceM : null;
	const prediction = usePrediction(running);
	const weeks = weeksUntil(day, goal.date);
	const raceSeconds = goal.targetS ?? prediction?.seconds ?? null;
	return (
		<>
			<Text tone="muted">
				{eventOf(goal.event)?.label ?? goal.event}, {fullDate(goal.date)}
			</Text>
			<Stats
				stats={[
					{ value: String(weeks), label: weeks === 1 ? 'Week to go' : 'Weeks to go' },
					...(goal.targetS ? [{ value: duration(goal.targetS), label: 'Target' }] : []),
					...(prediction ? [{ value: duration(prediction.seconds), label: 'Predicted today' }] : []),
				]}
			/>
			{prediction && goal.targetS ? <Text>{gapText(prediction.seconds, goal.targetS)}</Text> : null}
			{isRace(goal.event) ? <BlockCard day={day} raceDay={goal.date} /> : null}
			{isRace(goal.event) ? <ForecastNote day={day} raceDay={goal.date} /> : null}
			{running && raceSeconds ? (
				<RacePlan goal={goal} seconds={raceSeconds} metres={running} fromTarget={goal.targetS !== null} />
			) : null}
			{prediction ? (
				<Text variant="small" tone="muted">
					{prediction.typed
						? `From the 5 km time you set, ${duration(prediction.five)}.`
						: `From your best efforts in the last 12 weeks, worth a 5 km of ${duration(prediction.five)}.`}
				</Text>
			) : null}
		</>
	);
};

export default GoalFacts;
