import { daysBetween } from '@core/days';
import { weatherAdvice, weatherLine } from '@core/weather';
import { keys } from '@/data/keys';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

type WeatherCardProps = {
	date: string;
};

const FORECAST_DAYS = 14;

const Forecast = ({ date }: WeatherCardProps) => {
	const forecast = useDataQuery(keys.weather(date), (data) => data.weather.on(date)).data;
	if (!forecast) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Weather that day</Text>
			<Text>{weatherLine(forecast)}</Text>
			{weatherAdvice(forecast).map((advice) => (
				<Text key={advice} tone="muted">
					{advice}
				</Text>
			))}
			<Text variant="small" tone="muted">
				Forecast for where you last trained, from Open-Meteo.
			</Text>
		</Card>
	);
};

const WeatherCard = ({ date }: WeatherCardProps) => {
	const ahead = daysBetween(today(), date);
	return ahead >= 0 && ahead <= FORECAST_DAYS ? <Forecast date={date} /> : null;
};

export default WeatherCard;
