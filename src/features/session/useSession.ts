import { keys } from '@/data/keys';
import { useDataQuery } from '@/features/session/useDataQuery';

export const useSession = () => useDataQuery(keys.session, (data) => data.auth.current());
