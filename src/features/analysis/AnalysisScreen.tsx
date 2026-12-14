import { normalBand } from '@core/insight';
import { useState } from 'react';
import type { HealthDay } from '@/data/types';
import { sleepTime } from '@/ui/format';
import Loaded from '@/ui/Loaded';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import Segments from '@/ui/Segments';
import { useTheme } from '@/ui/theme';
import AdherenceCard from '@/features/analysis/AdherenceCard';
import PaceCurveCard from '@/features/analysis/PaceCurveCard';
import ReportCard from '@/features/analysis/ReportCard';
import RunFormCard from '@/features/analysis/RunFormCard';
import { efficiencyPoints } from '@/features/analysis/efficiencyPoints';
import { recordRows } from '@/features/analysis/records';
import RecordsCard from '@/features/analysis/RecordsCard';
import TrendCard from '@/features/analysis/TrendCard';
import { useAnalysis } from '@/features/analysis/useAnalysis';
import VolumeCard from '@/features/analysis/VolumeCard';
import { RANGES, rangeOf, type RangeKey } from '@/features/analysis/volumeView';
import PacesCard from '@/features/paces/PacesCard';
import ZonesCard from '@/features/review/ZonesCard';
import FormCard from '@/features/today/FormCard';

const whole = (unit: string) => (value: number) => `${Math.round(value)} ${unit}`;

const pointsOf = (nights: readonly HealthDay[], pick: (night: HealthDay) => number | null) =>
	nights.flatMap((night) => {
		const value = pick(night);
		return value === null ? [] : [{ date: night.date, value }];
	});

const bandNote = (points: readonly { value: number }[]) => {
	const band = normalBand(points.map((point) => point.value));
	return band ? `Your normal range in this period is ${band.low} to ${band.high} ms.` : undefined;
};

const AnalysisScreen = () => {
	const theme = useTheme();
	const [key, setKey] = useState<RangeKey>('6w');
	const range = rangeOf(key);
	const query = useAnalysis(range);
	return (
		<Screen top>
			<PageHeader title="Analysis" />
			<Segments options={RANGES} value={key} onChange={setKey} label="Period" />
			<Loaded query={query}>
				{(view) => (
					<>
						<VolumeCard range={range} volume={view.volume} />
						<FormCard days={view.load} period={range.label} />
						<AdherenceCard day={view.day} />
						<PacesCard />
						<ZonesCard title="Time in heart rate zones" seconds={view.zones} />
						<TrendCard
							title="Running efficiency"
							points={efficiencyPoints(view.details)}
							color={theme.accent}
							show={(value) => `${value.toFixed(2)} m per beat`}
							unit="runs"
							note="Metres covered per heartbeat, with hills evened out. Rising means the same pace costs you less."
						/>
						<RunFormCard details={view.details} />
						<TrendCard
							title="Overnight HRV"
							points={pointsOf(view.nights, (night) => night.hrvMs)}
							color={theme.ok}
							show={whole('ms')}
							note={bandNote(pointsOf(view.nights, (night) => night.hrvMs))}
						/>
						<TrendCard
							title="Resting heart rate"
							points={pointsOf(view.nights, (night) => night.restingHr)}
							color={theme.over}
							show={whole('bpm')}
						/>
						<TrendCard
							title="Sleep"
							points={pointsOf(view.nights, (night) => night.sleepS)}
							color={theme.info}
							show={sleepTime}
						/>
						<ReportCard day={view.day} />
						<PaceCurveCard details={view.details} day={view.day} />
						<RecordsCard rows={recordRows(view.details)} />
					</>
				)}
			</Loaded>
		</Screen>
	);
};

export default AnalysisScreen;
