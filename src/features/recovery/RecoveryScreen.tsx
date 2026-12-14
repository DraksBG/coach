import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import EnergyCard from '@/features/recovery/EnergyCard';
import HabitCard from '@/features/recovery/HabitCard';
import RecoveryWatch from '@/features/recovery/RecoveryWatch';
import SleepCard from '@/features/recovery/SleepCard';
import TripCard from '@/features/recovery/TripCard';
import { useRecovery } from '@/features/recovery/useRecovery';

const RecoveryScreen = () => {
	const { day, nights } = useRecovery();
	return (
		<Screen top>
			<PageHeader title="Recovery" />
			<Loaded query={nights}>
				{(rows) => (
					<>
						<RecoveryWatch day={day} />
						<SleepCard nights={rows} />
						<EnergyCard nights={rows} />
						<HabitCard day={day} nights={rows} />
						<TripCard day={day} manage />
					</>
				)}
			</Loaded>
		</Screen>
	);
};

export default RecoveryScreen;
