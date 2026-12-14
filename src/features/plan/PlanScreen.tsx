import { router } from 'expo-router';
import Card from '@/ui/Card';
import IconButton from '@/ui/IconButton';
import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import DaySessions from '@/features/calendar/DaySessions';
import MonthGrid from '@/features/calendar/MonthGrid';
import MonthNav from '@/features/calendar/MonthNav';
import MonthTotals from '@/features/calendar/MonthTotals';
import { useMonth } from '@/features/calendar/useMonth';
import AvailabilityCard from '@/features/plan/AvailabilityCard';
import ComingUp from '@/features/plan/ComingUp';
import ProposalList from '@/features/proposals/ProposalList';

const PlanScreen = () => {
	const calendar = useMonth();
	return (
		<Screen top>
			<PageHeader
				title="Plan"
				action={
					<IconButton
						icon="strength"
						label="Strength log"
						look="glass"
						onPress={() => router.navigate('/strength')}
					/>
				}
			/>
			<ProposalList />
			<MonthNav month={calendar.month} onMove={calendar.move} onToday={calendar.reset} />
			<Loaded query={calendar.view}>
				{({ activities, planned }) => (
					<>
						<Card>
							<MonthGrid
								month={calendar.month}
								weeks={calendar.weeks}
								today={calendar.day}
								selected={calendar.selected}
								activities={activities}
								planned={planned}
								onSelect={calendar.select}
							/>
							<MonthTotals month={calendar.month} activities={activities} />
						</Card>
						<DaySessions
							date={calendar.selected}
							today={calendar.day}
							activities={activities}
							planned={planned}
						/>
					</>
				)}
			</Loaded>
			<ComingUp day={calendar.day} />
			<AvailabilityCard day={calendar.day} />
		</Screen>
	);
};

export default PlanScreen;
