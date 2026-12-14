import { hrvAlert } from '@core/insight';
import { illnessSigns } from '@core/wellness';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { useRecovery } from '@/features/recovery/useRecovery';

type RecoveryWatchProps = {
	day: string;
};

const ASK = 'My overnight readings are off. Should I train today, and what should I change this week?';
const ILL =
	'A pattern in your readings, not a diagnosis. Train easy or rest today, and see a doctor if you feel ill.';
const TIRED = 'Keep sessions easy and sleep long until it is back in range.';

const RecoveryWatch = ({ day }: RecoveryWatchProps) => {
	const nights = useRecovery().nights.data ?? [];
	const signs = illnessSigns(nights, day);
	const alert = hrvAlert(
		nights.flatMap((night) => (night.hrvMs === null ? [] : [{ date: night.date, value: night.hrvMs }])),
		day,
	);
	if (!signs.length && !alert) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Recovery watch</Text>
			{signs.length ? (
				<View style={styles.signs}>
					<Text variant="strong">Your body may be fighting something</Text>
					{signs.map((sign) => (
						<Text key={sign}>{sign}</Text>
					))}
				</View>
			) : null}
			{alert ? (
				<Text>
					Overnight HRV has been below your normal range for {alert.days} nights. Normal for you is{' '}
					{alert.band.low} to {alert.band.high} ms, last night was {Math.round(alert.latest)} ms.
				</Text>
			) : null}
			<Text tone="muted">{signs.length ? ILL : TIRED}</Text>
			<Button
				label="Ask the coach what to change"
				onPress={() => router.navigate({ pathname: '/coach', params: { ask: ASK } })}
			/>
		</Card>
	);
};

export default RecoveryWatch;

const styles = StyleSheet.create({
	signs: { gap: space.xs },
});
