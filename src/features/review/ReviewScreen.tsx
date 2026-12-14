import { sportFamily } from '@core/plan';
import { router, useLocalSearchParams } from 'expo-router';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import { longDay } from '@/ui/format';
import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import Stats from '@/ui/Stats';
import CompareCard from '@/features/review/CompareCard';
import DebriefCard from '@/features/review/DebriefCard';
import EffectCard from '@/features/review/EffectCard';
import FeelCard from '@/features/review/FeelCard';
import PartsCard from '@/features/review/PartsCard';
import { reviewStats } from '@/features/review/stats';
import { useReview } from '@/features/review/useReview';
import ZonesCard from '@/features/review/ZonesCard';
import { SPORT_LOOK } from '@/features/sport/looks';

const ReviewScreen = () => {
	const id = Number(useLocalSearchParams<{ id: string }>().id);
	const query = useReview(id);
	return (
		<Screen top>
			<Loaded query={query}>
				{({ activity, feedback }) =>
					activity ? (
						<>
							<PageHeader
								back
								title={activity.name || SPORT_LOOK[sportFamily(activity.sport)].label}
								note={`${longDay(activity.localDate)}, ${SPORT_LOOK[sportFamily(activity.sport)].label.toLowerCase()}`}
							/>
							<Card>
								<Stats stats={reviewStats(activity)} />
								<Button
									label="Ask the coach about this session"
									variant="primary"
									onPress={() =>
										router.navigate({
											pathname: '/coach',
											params: { ask: `Analyse my session #${activity.id} from ${activity.localDate}.` },
										})
									}
								/>
							</Card>
							<DebriefCard activityId={activity.id} />
							<ZonesCard
								title="Time in heart rate zones"
								seconds={[
									activity.zone1S,
									activity.zone2S,
									activity.zone3S,
									activity.zone4S,
									activity.zone5S,
								].map((value) => value ?? 0)}
							/>
							<ZonesCard
								title="Time in power zones"
								seconds={[
									activity.power1S,
									activity.power2S,
									activity.power3S,
									activity.power4S,
									activity.power5S,
								].map((seconds) => seconds ?? 0)}
							/>
							<PartsCard parts={activity.parts} running={sportFamily(activity.sport) === 'running'} />
							<CompareCard activity={activity} />
							<EffectCard activity={activity} />
							<FeelCard activityId={activity.id} saved={feedback} />
						</>
					) : (
						<>
							<PageHeader back title="Session" />
							<Empty text="This session is not in your Garmin history." />
						</>
					)
				}
			</Loaded>
		</Screen>
	);
};

export default ReviewScreen;
