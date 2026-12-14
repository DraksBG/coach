import { keys } from '@/data/keys';
import { useDataQuery } from '@/features/session/useDataQuery';

const FRESH_MS = 60_000;

export const useCoachMessages = () =>
	useDataQuery(keys.coach, (data) => data.coach.messages(), { refetchMs: FRESH_MS });
