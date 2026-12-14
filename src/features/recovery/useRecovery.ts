import { daysBefore } from '@core/days';
import { keys } from '@/data/keys';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

const DAYS = 35;

export const useRecovery = () => {
	const day = today();
	const from = daysBefore(day, DAYS);
	const nights = useDataQuery(keys.healthDetails(from), (data) => data.health.details(from));
	return { day, nights };
};
