import { racePredictions, trainingPaces } from '@core/paces';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import { duration } from '@/ui/format';
import Rows from '@/ui/Rows';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { usePaces } from '@/features/paces/usePaces';

const PacesCard = () => {
	const paces = usePaces().data;
	if (!paces) {
		return null;
	}
	const { five, typed } = paces;
	return (
		<Card>
			<Text variant="heading">Your paces</Text>
			{five === null ? (
				<Text tone="muted">
					No recent run is long enough to set your paces. Type your current 5 km time in the settings.
				</Text>
			) : (
				<>
					<Text tone="muted">
						{typed ? 'From the 5 km time you set' : 'From your best efforts in the last 12 weeks'}, a 5 km of{' '}
						{duration(five)}. The coach writes sessions with these.
					</Text>
					<Rows>
						{trainingPaces(five).map((pace) => (
							<View key={pace.key} style={styles.row}>
								<View style={styles.text}>
									<Text variant="strong">{pace.label}</Text>
									<Text variant="small" tone="muted">
										{pace.use}
									</Text>
								</View>
								<Text variant="number">
									{duration(pace.fast)} to {duration(pace.slow)} /km
								</Text>
							</View>
						))}
					</Rows>
					<Text variant="heading">Race predictions</Text>
					<Stats
						stats={racePredictions(five).map((race) => ({
							value: duration(race.seconds),
							label: race.label,
						}))}
					/>
				</>
			)}
			<Button label="Set your current 5 km time" onPress={() => router.navigate('/settings')} />
		</Card>
	);
};

export default PacesCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0, gap: space.xxs },
});
