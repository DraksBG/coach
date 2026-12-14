import { useState } from 'react';
import { keys } from '@/data/keys';
import type { Picture } from '@/data/types';
import { canPickFrames, pickFrames } from '@/lib/frames';
import { useDataMutation } from '@/features/session/useDataMutation';

const ASK =
	'Check my running technique from these side-on pictures. Tell me what looks good and give me at most three things to work on.';

export const useFormCheck = () => {
	const [problem, setProblem] = useState<string | null>(null);
	const send = useDataMutation(
		(data, pictures: readonly Picture[]) => data.coach.send(ASK, pictures),
		[keys.coach],
	);
	const pick = async () => {
		setProblem(null);
		try {
			const pictures = await pickFrames();
			if (pictures?.length) {
				send.mutate(pictures);
			}
		} catch (error) {
			setProblem(error instanceof Error ? error.message : 'That file could not be read.');
		}
	};
	if (!canPickFrames) {
		return null;
	}
	return {
		busy: send.isPending,
		pick: () => void pick(),
		problem: problem ?? send.error?.message ?? null,
	};
};
