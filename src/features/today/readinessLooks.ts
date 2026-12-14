import type { Readiness, ReadinessBand, ReadinessKey } from '@core/readiness';
import type { ColorName } from '@/ui/theme';

export const BAND_LOOK: Record<ReadinessBand, { title: string; tone: ColorName }> = {
	ready: { title: 'Ready for quality work', tone: 'ok' },
	steady: { title: 'Fine for steady training', tone: 'warn' },
	recover: { title: 'Take it easy today', tone: 'over' },
};

export const LIMITER_TEXT: Record<ReadinessKey, string> = {
	hrv: 'Overnight HRV is below your normal range.',
	restingHr: 'Resting heart rate is above your normal.',
	sleep: 'Last night was short on sleep.',
	form: 'Recent training is still in your legs.',
};

export const IN_RANGE = 'Your recovery signals are in their normal range.';

export const glowTone = (readiness: Readiness | null): ColorName =>
	readiness ? BAND_LOOK[readiness.band].tone : 'accent';
