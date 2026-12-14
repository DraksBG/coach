import { predictTime } from '@core/predict';
import { usePaces } from '@/features/paces/usePaces';

const FIVE_KM = 5000;

export const usePrediction = (metres: number | null) => {
	const paces = usePaces().data;
	if (metres === null || !paces || paces.five === null) {
		return null;
	}
	return {
		seconds: predictTime({ metres: FIVE_KM, seconds: paces.five }, metres),
		five: paces.five,
		typed: paces.typed,
	};
};
