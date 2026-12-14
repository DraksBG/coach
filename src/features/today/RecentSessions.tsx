import type { Activity } from '@/data/types';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import SessionRow from '@/features/sessions/SessionRow';

type RecentSessionsProps = {
	activities: readonly Activity[];
};

const RecentSessions = ({ activities }: RecentSessionsProps) => (
	<Card>
		<Text variant="heading">Recent sessions</Text>
		{activities.length ? (
			<Rows>
				{activities.map((activity) => (
					<SessionRow key={activity.id} activity={activity} />
				))}
			</Rows>
		) : (
			<Empty text="Your sessions show here after the next Garmin sync." />
		)}
	</Card>
);

export default RecentSessions;
