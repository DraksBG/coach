import Loaded from '@/ui/Loaded';
import Screen from '@/ui/Screen';
import ProposalList from '@/features/proposals/ProposalList';
import RecoveryWatch from '@/features/recovery/RecoveryWatch';
import TripCard from '@/features/recovery/TripCard';
import CoachCard from '@/features/today/CoachCard';
import FormCard from '@/features/today/FormCard';
import GoalSummary from '@/features/today/GoalSummary';
import ReadinessHero from '@/features/today/ReadinessHero';
import { glowTone } from '@/features/today/readinessLooks';
import RecentSessions from '@/features/today/RecentSessions';
import TodayHeader from '@/features/today/TodayHeader';
import TodayPlan from '@/features/today/TodayPlan';
import { useToday } from '@/features/today/useToday';
import WeekCard from '@/features/today/WeekCard';

const TodayScreen = () => {
	const query = useToday();
	return (
		<Screen top glow={query.data ? glowTone(query.data.readiness) : null}>
			<Loaded query={query}>
				{(view) => (
					<>
						<TodayHeader day={view.day} syncedAt={view.syncedAt} />
						<ReadinessHero readiness={view.readiness} night={view.night} />
						<TodayPlan day={view.day} />
						<WeekCard day={view.day} />
						<CoachCard day={view.day} />
						<ProposalList />
						<TripCard day={view.day} />
						<RecoveryWatch day={view.day} />
						<FormCard days={view.form} period="Last 6 weeks" />
						<GoalSummary day={view.day} />
						<RecentSessions activities={view.recent} />
					</>
				)}
			</Loaded>
		</Screen>
	);
};

export default TodayScreen;
