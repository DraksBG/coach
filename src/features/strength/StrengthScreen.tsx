import Empty from '@/ui/Empty';
import ErrorNote from '@/ui/ErrorNote';
import { longDay } from '@/ui/format';
import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import AddSet from '@/features/strength/AddSet';
import DaySets from '@/features/strength/DaySets';
import MuscleCard from '@/features/strength/MuscleCard';
import ProgressCard from '@/features/strength/ProgressCard';
import { useStrength } from '@/features/strength/useStrength';

const PAST_DAYS = 6;

const StrengthScreen = () => {
	const { day, sets, add, remove } = useStrength();
	const error = add.error ?? remove.error;
	return (
		<Screen top>
			<PageHeader back title="Strength log" note="The coach reads these sets with your sessions." />
			<Loaded query={sets}>
				{(all) => {
					const todays = all.filter((set) => set.date === day);
					const days = [...new Set(all.filter((set) => set.date < day).map((set) => set.date))];
					return (
						<>
							<AddSet day={day} sets={all} busy={add.isPending} onAdd={add.mutate} />
							{error ? <ErrorNote text={error.message} /> : null}
							{todays.length ? (
								<DaySets title="Today" sets={todays} onRemove={remove.mutate} />
							) : (
								<Empty text="No sets logged today." />
							)}
							<MuscleCard sets={all} day={day} />
							<ProgressCard sets={all} />
							{days.slice(0, PAST_DAYS).map((date) => (
								<DaySets key={date} title={longDay(date)} sets={all.filter((set) => set.date === date)} />
							))}
						</>
					);
				}}
			</Loaded>
		</Screen>
	);
};

export default StrengthScreen;
