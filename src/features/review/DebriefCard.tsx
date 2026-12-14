import { keys } from '@/data/keys';
import { speak } from '@/lib/speak';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import { useDataQuery } from '@/features/session/useDataQuery';

type DebriefCardProps = {
	activityId: number;
};

const TITLE = "Coach's debrief";

const DebriefCard = ({ activityId }: DebriefCardProps) => {
	const debrief = useDataQuery(keys.debrief(activityId), (data) => data.activities.debrief(activityId)).data;
	if (!debrief) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">{TITLE}</Text>
			<Text>{debrief}</Text>
			<Button label="Listen to the debrief" variant="quiet" onPress={() => speak(debrief)} />
		</Card>
	);
};

export default DebriefCard;
