import { monthEnd, monthOf, shiftMonth } from '@core/calendar';
import { report, reportText } from '@core/report';
import { useState } from 'react';
import { keys } from '@/data/keys';
import { shareText, type Shared } from '@/lib/share';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import { monthLabel } from '@/ui/format';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useDataQuery } from '@/features/session/useDataQuery';

type ReportCardProps = {
	day: string;
};

type PeriodKey = 'month' | 'last' | 'year';

const PERIODS: readonly { key: PeriodKey; label: string }[] = [
	{ key: 'month', label: 'This month' },
	{ key: 'last', label: 'Last month' },
	{ key: 'year', label: 'This year' },
];

const periodOf = (key: PeriodKey, day: string) => {
	const month = monthOf(day);
	const last = shiftMonth(month, -1);
	return {
		month: { title: monthLabel(month), from: `${month}-01`, to: day },
		last: { title: monthLabel(last), from: `${last}-01`, to: monthEnd(last) },
		year: { title: day.slice(0, 4), from: `${day.slice(0, 4)}-01-01`, to: day },
	}[key];
};

const SHARED_WORDS: Record<Shared, string> = { shared: 'Shared.', copied: 'Copied. Paste it anywhere.' };

const ReportCard = ({ day }: ReportCardProps) => {
	const [key, setKey] = useState<PeriodKey>('month');
	const [shared, setShared] = useState<Shared | null>(null);
	const yearStart = `${shiftMonth(monthOf(day), -1).slice(0, 4)}-01-01`;
	const activities = useDataQuery(keys.activities(yearStart), (data) =>
		data.activities.since(yearStart),
	).data;
	const nights = useDataQuery(keys.health(yearStart), (data) => data.health.since(yearStart)).data;
	if (!activities || !nights) {
		return null;
	}
	const period = periodOf(key, day);
	const data = report(activities, nights, period.from, period.to);
	const share = async () => setShared(await shareText(reportText(`Training, ${period.title}`, data)));
	return (
		<Card>
			<Text variant="heading">Report</Text>
			<Chips
				options={PERIODS}
				value={key}
				onChange={(next) => {
					setKey(next);
					setShared(null);
				}}
				label="Report period"
			/>
			<Text variant="strong">{period.title}</Text>
			<Stats
				stats={[
					{ value: String(data.sessions), label: 'Sessions' },
					{ value: `${data.hours} h`, label: 'Training time' },
					{ value: String(data.activeDays), label: 'Active days' },
				]}
			/>
			{data.km.length ? (
				<Stats stats={data.km.map((row) => ({ value: `${row.km} km`, label: row.sport }))} />
			) : null}
			<Stats
				stats={[
					{ value: data.sleepHours === null ? '–' : `${data.sleepHours} h`, label: 'Average sleep' },
					{ value: data.hrvMs === null ? '–' : `${data.hrvMs} ms`, label: 'Average HRV' },
					{ value: data.longest ? `${data.longest.km} km` : '–', label: 'Longest session' },
				]}
			/>
			<Button label="Share this report" onPress={() => void share()} />
			{shared ? <Text tone="muted">{SHARED_WORDS[shared]}</Text> : null}
		</Card>
	);
};

export default ReportCard;
