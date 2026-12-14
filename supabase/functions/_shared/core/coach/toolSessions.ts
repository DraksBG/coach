import { idArg, rangeArg, textArg } from './args.ts';
import { newest, sessionLine } from './format.ts';
import { day, type ToolDef } from './tool.ts';

const MAX_ROWS = 80;

const ZONES = [1, 2, 3, 4, 5].flatMap((zone) => [`hrTimeInZone_${zone}`, `powerTimeInZone_${zone}`]);

const DETAIL_FIELDS: readonly string[] = [
	'activityName',
	'startTimeLocal',
	'locationName',
	'distance',
	'duration',
	'movingDuration',
	'averageHR',
	'maxHR',
	...ZONES,
	'averageSpeed',
	'maxSpeed',
	'avgGradeAdjustedSpeed',
	'elevationGain',
	'elevationLoss',
	'calories',
	'aerobicTrainingEffect',
	'anaerobicTrainingEffect',
	'trainingEffectLabel',
	'activityTrainingLoad',
	'averageRunningCadenceInStepsPerMinute',
	'avgStrideLength',
	'avgGroundContactTime',
	'avgVerticalOscillation',
	'avgPower',
	'normPower',
	'maxPower',
	'avgRespirationRate',
	'differenceBodyBattery',
	'lapCount',
	'fastestSplit_1000',
	'fastestSplit_1609',
	'fastestSplit_5000',
	'fastestSplit_10000',
	'fastestSplit_21098',
	'fastestSplit_42195',
	'poolLength',
	'activeLengths',
	'strokes',
	'averageSwolf',
	'averageSwimCadenceInStrokesPerMinute',
	'splitSummaries',
];

export const getSessions: ToolDef = {
	name: 'get_sessions',
	description:
		'List the sessions recorded by Garmin between two dates, oldest first, each with its session id. Reaches the whole history. The optional sport filter matches part of the sport name: "run" matches running and treadmill_running, "swim" matches lap_swimming. Returns the newest 80 of the range and says how many older ones were omitted.',
	input_schema: {
		type: 'object',
		properties: {
			from: day('First day, default 28 days before the last day'),
			to: day('Last day, default today'),
			sport: { type: 'string', description: 'Part of a sport name, for example run, swim, cycl, strength' },
		},
	},
	run: async ({ store, today }, input) => {
		const { from, to } = rangeArg(input, today, 28);
		const all = await store.sessions(from, to, textArg(input.sport, 40).toLowerCase());
		const { shown, omitted } = newest(all, MAX_ROWS);
		return { from, to, sessions: shown.map(sessionLine), omitted };
	},
};

export const getSessionDetail: ToolDef = {
	name: 'get_session_detail',
	description:
		'Everything Garmin recorded for one session: time in each heart rate and power zone, training effect, pace, cadence, power, elevation, fastest splits and split summaries. Durations are seconds, distances metres, speeds metres per second. Fields Garmin did not record are absent.',
	input_schema: {
		type: 'object',
		properties: { session_id: { type: 'integer', description: 'The number after # in a session line' } },
		required: ['session_id'],
	},
	run: async ({ store }, input) => {
		const raw = await store.sessionRaw(idArg(input.session_id, 'session_id'));
		if (!raw) {
			throw new Error('No recorded session has that id');
		}
		return Object.fromEntries(DETAIL_FIELDS.filter((key) => raw[key] != null).map((key) => [key, raw[key]]));
	},
};
