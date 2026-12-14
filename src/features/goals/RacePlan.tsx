import { raceSplits } from '@core/block';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Goal } from '@/data/types';
import Button from '@/ui/Button';
import { duration, pace } from '@/ui/format';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type RacePlanProps = {
	goal: Goal;
	seconds: number;
	metres: number;
	fromTarget: boolean;
};

const LONG_RACE = 15000;

const markLabel = (metres: number) =>
	Number.isInteger(metres / 1000) ? `${metres / 1000} km` : `${(metres / 1000).toFixed(1)} km`;

const taperAsk = (goal: Goal) =>
	`Plan my taper and race day for ${goal.title} on ${goal.date}: the last two weeks, and how to pace the race.`;

const RacePlan = ({ goal, seconds, metres, fromTarget }: RacePlanProps) => {
	const [open, setOpen] = useState(false);
	const splits = raceSplits(seconds, metres, metres > LONG_RACE ? 5000 : 1000);
	return (
		<>
			<Text>
				Even pace for {duration(seconds)}: {pace(seconds / (metres / 1000))}
				{fromTarget ? ', from your target.' : ', from the predicted time.'}
			</Text>
			<Button
				variant="quiet"
				label={open ? 'Hide race splits' : 'Show race splits'}
				onPress={() => setOpen(!open)}
			/>
			{open ? (
				<View style={styles.grid}>
					{splits.map((split) => (
						<View key={split.metres} style={styles.split}>
							<Text variant="strong">{duration(split.seconds)}</Text>
							<Text variant="small" tone="muted">
								{markLabel(split.metres)}
							</Text>
						</View>
					))}
				</View>
			) : null}
			<Button
				label="Ask for a taper and race-day plan"
				onPress={() => router.navigate({ pathname: '/coach', params: { ask: taperAsk(goal) } })}
			/>
		</>
	);
};

export default RacePlan;

const styles = StyleSheet.create({
	grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
	split: { width: 72, gap: space.xxs },
});
