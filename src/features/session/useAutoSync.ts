import { syncDue } from '@core/retry';
import { useEffect, useRef } from 'react';
import { keys } from '@/data/keys';
import { useDataQuery } from '@/features/session/useDataQuery';
import { useSync } from '@/features/session/useSync';

const TRY_AGAIN_MS = 5 * 60_000;

export const useAutoSync = () => {
	const last = useDataQuery(keys.lastSync, (data) => data.sync.last());
	const { run, busy } = useSync();
	const tried = useRef(0);
	const finishedAt = last.data?.finishedAt ?? null;
	const checkedAt = last.dataUpdatedAt;
	useEffect(() => {
		const now = Date.now();
		if (checkedAt && !busy && syncDue(finishedAt, now) && now - tried.current > TRY_AGAIN_MS) {
			tried.current = now;
			run();
		}
	}, [checkedAt, finishedAt, busy, run]);
};
