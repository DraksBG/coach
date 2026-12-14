import { useLocalSearchParams } from 'expo-router';
import { keys } from '@/data/keys';
import Empty from '@/ui/Empty';
import { longDay } from '@/ui/format';
import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import { useDataQuery } from '@/features/session/useDataQuery';
import Follow from '@/features/workout/Follow';
import FuelCard from '@/features/workout/FuelCard';
import WeatherCard from '@/features/workout/WeatherCard';

const WorkoutScreen = () => {
	const id = Number(useLocalSearchParams<{ id: string }>().id);
	const query = useDataQuery(keys.planned(id), (data) => data.plan.one(id));
	return (
		<Screen top>
			<Loaded query={query}>
				{(session) =>
					session ? (
						<>
							<PageHeader
								back
								title={session.title}
								note={`${longDay(session.date)}, ${session.durationMin} min, ${session.intensity}`}
							/>
							{session.sport === 'strength' ? null : <WeatherCard date={session.date} />}
							{session.sport === 'strength' ? null : (
								<FuelCard date={session.date} minutes={session.durationMin} intensity={session.intensity} />
							)}
							<Follow session={session} />
						</>
					) : (
						<>
							<PageHeader back title="Session" />
							<Empty text="This session is no longer in the plan." />
						</>
					)
				}
			</Loaded>
		</Screen>
	);
};

export default WorkoutScreen;
