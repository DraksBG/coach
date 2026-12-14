import Text from '@/ui/Text';
import { fullDate, signed } from '@/ui/format';
import { useForecast } from '@/features/goals/useForecast';

type ForecastNoteProps = {
	day: string;
	raceDay: string;
};

const FRESH = 5;
const TIRED = -10;

const formWords = (form: number) => {
	if (form >= FRESH) {
		return 'fresh';
	}
	return form <= TIRED ? 'still carrying fatigue' : 'neither fresh nor tired';
};

const ForecastNote = ({ day, raceDay }: ForecastNoteProps) => {
	const forecast = useForecast(day, raceDay);
	if (!forecast) {
		return null;
	}
	const short = forecast.until < raceDay;
	return (
		<Text>
			If you follow the plan{short ? `, which runs to ${fullDate(forecast.until)}` : ''}: fitness{' '}
			{Math.round(forecast.now.fitness)} now, {Math.round(forecast.then.fitness)}{' '}
			{short ? 'then' : 'on the day'}, with form {signed(forecast.then.form)}, {formWords(forecast.then.form)}
			.
		</Text>
	);
};

export default ForecastNote;
