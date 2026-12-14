import type { ActivityDetail } from '@/data/types';
import Card from '@/ui/Card';
import { duration } from '@/ui/format';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';

type EffectCardProps = {
	activity: ActivityDetail;
};

const SPLITS: readonly { label: string; pick: (a: ActivityDetail) => number | null }[] = [
	{ label: 'Best 1 km', pick: (a) => a.best1kS },
	{ label: 'Best 5 km', pick: (a) => a.best5kS },
	{ label: 'Best 10 km', pick: (a) => a.best10kS },
	{ label: 'Best half', pick: (a) => a.bestHalfS },
	{ label: 'Best marathon', pick: (a) => a.bestMarathonS },
];

const SHOWN_SPLITS = 3;

const words = (label: string) => label.toLowerCase().replaceAll('_', ' ');

const EffectCard = ({ activity }: EffectCardProps) => {
	const effects = [
		{ value: activity.aerobicEffect, label: 'Aerobic effect, of 5' },
		{ value: activity.anaerobicEffect, label: 'Anaerobic effect, of 5' },
	].flatMap(({ value, label }) => (value === null ? [] : [{ value: value.toFixed(1), label }]));
	const splits = SPLITS.flatMap(({ label, pick }) => {
		const seconds = pick(activity);
		return seconds === null ? [] : [{ value: duration(seconds), label }];
	}).slice(-SHOWN_SPLITS);
	if (!effects.length && !splits.length) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">
				{activity.effectLabel ? `Garmin calls it ${words(activity.effectLabel)}` : 'Training effect'}
			</Text>
			{effects.length ? <Stats stats={effects} /> : null}
			{splits.length ? <Stats stats={splits} /> : null}
		</Card>
	);
};

export default EffectCard;
