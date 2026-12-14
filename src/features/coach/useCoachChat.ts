import { useState } from 'react';
import { keys } from '@/data/keys';
import { useDataMutation } from '@/features/session/useDataMutation';

export const useCoachChat = () => {
	const [draft, setDraft] = useState('');
	const send = useDataMutation((data, text: string) => data.coach.send(text), [keys.coach, keys.proposals]);
	const ask = (message: string) => {
		const text = message.trim();
		if (!text || send.isPending) {
			return;
		}
		setDraft('');
		send.mutate(text, { onError: () => setDraft(text) });
	};
	return {
		draft,
		setDraft,
		ask,
		pending: send.isPending ? (send.variables ?? null) : null,
		error: send.error,
	};
};
