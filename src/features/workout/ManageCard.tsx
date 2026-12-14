import { daysBefore } from '@core/days';
import { router } from 'expo-router';
import { keys } from '@/data/keys';
import type { Planned } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import ErrorNote from '@/ui/ErrorNote';
import { dayLabel } from '@/ui/format';
import Text from '@/ui/Text';
import { today } from '@/features/session/today';
import { useDataMutation } from '@/features/session/useDataMutation';

type ManageCardProps = {
	session: Planned;
};

const AHEAD = 7;

const briefAsk = (session: Planned) =>
	`Brief me before "${session.title}" on ${session.date}: what it is for, the paces or effort for each part, and what to watch.`;

const ManageCard = ({ session }: ManageCardProps) => {
	const day = today();
	const days = Array.from({ length: AHEAD + 1 }, (_, i) => daysBefore(day, -i));
	const move = useDataMutation((data, date: string) => data.plan.move(session.id, date), [keys.plans]);
	const skip = useDataMutation((data) => data.plan.skip(session.id), [keys.plans]);
	const error = move.error ?? skip.error;
	return (
		<Card>
			<Text variant="heading">Before you start</Text>
			<Button
				label="Ask the coach for a briefing"
				onPress={() => router.navigate({ pathname: '/coach', params: { ask: briefAsk(session) } })}
			/>
			<Text variant="small" tone="muted">
				Move it to another day
			</Text>
			<Chips
				options={days.map((date) => ({ key: date, label: date === day ? 'Today' : dayLabel(date) }))}
				value={session.date}
				onChange={(date) => move.mutate(date)}
				label="Move it to another day"
			/>
			{error ? <ErrorNote text={error.message} /> : null}
			<Button
				variant="danger"
				label="Skip this session"
				disabled={skip.isPending}
				onPress={() => skip.mutate(undefined, { onSuccess: () => router.replace('/plan') })}
			/>
		</Card>
	);
};

export default ManageCard;
