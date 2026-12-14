import { fuelPlan } from '@core/fuel';
import type { Intensity } from '@core/plan';
import { keys } from '@/data/keys';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import { useDataQuery } from '@/features/session/useDataQuery';

type FuelCardProps = {
	date: string;
	minutes: number;
	intensity: Intensity;
};

const MIN_MINUTES = 60;

const FuelCard = ({ date, minutes, intensity }: FuelCardProps) => {
	const forecast = useDataQuery(keys.weather(date), (data) => data.weather.on(date)).data;
	if (minutes < MIN_MINUTES) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Fuel and drink</Text>
			{fuelPlan(minutes, intensity, forecast?.maxC ?? null).lines.map((line) => (
				<Text key={line}>{line}</Text>
			))}
			<Text variant="small" tone="muted">
				General sports nutrition ranges. Practise in training what you will use in a race.
			</Text>
		</Card>
	);
};

export default FuelCard;
