import { daysBefore } from '@core/days';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import PlannedRow from '@/features/planned/PlannedRow';
import { usePlanned } from '@/features/planned/usePlanned';

type ComingUpProps = {
	day: string;
};

const AHEAD_DAYS = 14;

const ComingUp = ({ day }: ComingUpProps) => {
	const rows = usePlanned(day, daysBefore(day, -AHEAD_DAYS)).data ?? [];
	return (
		<Card>
			<Text variant="heading">Next two weeks</Text>
			{rows.length ? (
				<Rows>
					{rows.map((row) => (
						<PlannedRow key={row.session.id} {...row} />
					))}
				</Rows>
			) : (
				<Empty text="Nothing is planned yet. Ask the coach for a session or a plan, then accept what it proposes." />
			)}
		</Card>
	);
};

export default ComingUp;
