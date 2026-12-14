import { withWeekday } from '../days.ts';
import type { Night, Note, Planned, Proposal, Session } from './store.ts';

export const whole = (value: number): string => String(Math.round(value));

const parts = (items: readonly (string | null)[]): string => items.filter((item) => item !== null).join(', ');

export const lines = (items: readonly string[]): string => (items.length ? items.join('\n') : 'none');

export const newest = <T>(items: readonly T[], max: number) => ({
	shown: items.slice(-max),
	omitted: Math.max(0, items.length - max),
});

export const sessionLine = (session: Session): string =>
	`#${session.id} ${withWeekday(session.local_date)} ${session.sport} "${session.name}" ${parts([
		session.distance_m ? `${(session.distance_m / 1000).toFixed(1)} km` : null,
		`${whole(session.duration_s / 60)} min`,
		session.avg_hr === null ? null : `avg HR ${whole(session.avg_hr)}`,
		session.load === null ? null : `load ${whole(session.load)}`,
	])}`;

const battery = (low: number | null | undefined, high: number | null | undefined): string | null => {
	if (low != null && high != null) {
		return `Body Battery ${whole(low)} to ${whole(high)}`;
	}
	if (high != null) {
		return `Body Battery high ${whole(high)}`;
	}
	return low == null ? null : `Body Battery low ${whole(low)}`;
};

export const nightLine = (night: Night): string =>
	`${withWeekday(night.date)} ${
		parts([
			night.resting_hr === null ? null : `resting HR ${whole(night.resting_hr)}`,
			night.hrv_ms === null ? null : `HRV ${whole(night.hrv_ms)} ms`,
			night.sleep_s === null ? null : `sleep ${(night.sleep_s / 3600).toFixed(1)} h`,
			night.sleep_score === null ? null : `sleep score ${whole(night.sleep_score)}`,
			night.need_min ? `sleep need ${(night.need_min / 60).toFixed(1)} h` : null,
			night.deep_s ? `deep ${whole(night.deep_s / 60)} min` : null,
			night.rem_s ? `REM ${whole(night.rem_s / 60)} min` : null,
			night.sleep_respiration ? `breathing ${Math.round(night.sleep_respiration * 10) / 10} per min` : null,
			night.spo2 ? `blood oxygen ${whole(night.spo2)}%` : null,
			night.stress_avg ? `stress ${whole(night.stress_avg)}` : null,
			battery(night.battery_low, night.battery_high),
		]) || 'no readings'
	}`;

export const noteLine = (note: Note): string =>
	`note ${note.id} (${withWeekday(note.created_on)}): ${note.note}`;

export const plannedLine = (planned: Planned): string =>
	`plan ${planned.id} ${withWeekday(planned.date)} ${planned.sport} "${planned.title}" ${parts([
		`${planned.duration_min} min`,
		planned.intensity,
		`from ${planned.source}`,
	])}${planned.details ? `: ${planned.details}` : ''}`;

export const proposalLine = (proposal: Proposal): string =>
	`proposal ${proposal.id} (${withWeekday(proposal.created_on)}): ${proposal.summary}. Reason: ${proposal.reason}`;
