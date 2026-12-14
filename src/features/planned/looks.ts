import type { Intensity, PlanStatus } from '@core/plan';
import type { ColorName } from '@/ui/theme';

export const INTENSITY_TONE: Record<Intensity, ColorName> = { easy: 'info', moderate: 'warn', hard: 'over' };

export const STATUS_LOOK: Record<PlanStatus, { label: string; tone: ColorName }> = {
	done: { label: 'Done', tone: 'ok' },
	missed: { label: 'Missed', tone: 'over' },
	planned: { label: 'Planned', tone: 'muted' },
};
