import { keys } from '@/data/keys';
import { combine } from '@/features/session/combine';
import { useDataQuery } from '@/features/session/useDataQuery';

export const useReview = (id: number) =>
	combine(
		[
			useDataQuery(keys.activity(id), (data) => data.activities.detail(id)),
			useDataQuery(keys.feedback(id), (data) => data.feedback.of(id)),
		],
		(activity, feedback) => ({ activity, feedback }),
	);
