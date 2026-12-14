import { keys } from '@/data/keys';
import { useDataQuery } from '@/features/session/useDataQuery';

export const useProposals = () => useDataQuery(keys.proposals, (data) => data.proposals.pending());
