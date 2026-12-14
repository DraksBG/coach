import { zoneShares } from '@core/zones';
import Card from '@/ui/Card';
import Legend from '@/ui/Legend';
import SegmentBar from '@/ui/SegmentBar';
import Text from '@/ui/Text';
import { useZones } from '@/ui/theme';

type ZonesCardProps = {
	title: string;
	seconds: readonly number[];
};

const LONG = 10 * 3600;

const timeIn = (seconds: number) =>
	seconds >= LONG ? `${Math.round(seconds / 3600)}h` : `${Math.round(seconds / 60)}m`;

const ZonesCard = ({ title, seconds }: ZonesCardProps) => {
	const zones = useZones();
	if (!seconds.some((value) => value > 0)) {
		return null;
	}
	const shares = zoneShares(seconds);
	const items = seconds.map((value, zone) => ({
		key: `z${zone + 1}`,
		label: `Z${zone + 1} ${timeIn(value)}`,
		share: shares[zone] ?? 0,
		color: zones[zone] ?? zones[0],
	}));
	return (
		<Card>
			<Text variant="heading">{title}</Text>
			<SegmentBar segments={items} label={items.map((item) => item.label).join(', ')} />
			<Legend items={items} />
		</Card>
	);
};

export default ZonesCard;
