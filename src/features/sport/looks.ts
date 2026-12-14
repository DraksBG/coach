import type { PlanSport } from '@core/plan';
import type { ColorName } from '@/ui/theme';

export const SPORT_LOOK: Record<PlanSport, { label: string; tone: ColorName }> = {
	running: { label: 'Run', tone: 'run' },
	cycling: { label: 'Ride', tone: 'ride' },
	swimming: { label: 'Swim', tone: 'swim' },
	strength: { label: 'Strength', tone: 'strength' },
	other: { label: 'Other', tone: 'muted' },
};
