import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryStore, type Athlete } from './memoryStore.ts';
import { toolRunner } from './tools.ts';

const today = '2026-11-12';

const planned = {
	sport: 'running' as const,
	title: 'Threshold',
	details: '',
	duration_min: 60,
	intensity: 'hard' as const,
	source: 'coach' as const,
	change_note: '',
};

const athlete: Athlete = {
	sessions: [
		{
			id: 1,
			local_date: '2026-10-27',
			sport: 'running',
			name: 'Intervals',
			duration_s: 3000,
			distance_m: 10000,
			avg_hr: 158,
			load: 150,
			raw: { averageHR: 158, hrTimeInZone_4: 1440, ownerFullName: 'Someone' },
		},
		{
			id: 2,
			local_date: '2026-10-29',
			sport: 'lap_swimming',
			name: 'Pool',
			duration_s: 1800,
			distance_m: 1500,
			avg_hr: 120,
			load: 30,
		},
		{
			id: 3,
			local_date: '2026-11-01',
			sport: 'treadmill_running',
			name: 'Easy',
			duration_s: 2400,
			distance_m: 6000,
			avg_hr: 130,
			load: 50,
		},
	],
	nights: [{ date: '2026-11-11', resting_hr: 43, hrv_ms: 99, sleep_s: 28080, sleep_score: 89 }],
	thresholds: null,
	notes: [],
	plan: [
		{ ...planned, id: 9, date: '2026-11-10' },
		{ ...planned, id: 10, date: '2026-11-13' },
	],
	proposals: [],
};

const setup = () => {
	const store = memoryStore(athlete, today);
	return { store, run: toolRunner({ store, today }) };
};

const session = {
	date: '2026-11-16',
	sport: 'swimming',
	title: 'Easy swim',
	duration_min: 40,
	intensity: 'easy',
	reason: 'Asked',
};

test('sessions come back for the dates asked, oldest first', async () => {
	const result = await setup().run('get_sessions', { from: '2026-10-28', to: '2026-11-02' });
	assert.deepEqual(result, {
		from: '2026-10-28',
		to: '2026-11-02',
		sessions: [
			'#2 Thursday 2026-10-29 lap_swimming "Pool" 1.5 km, 30 min, avg HR 120, load 30',
			'#3 Sunday 2026-11-01 treadmill_running "Easy" 6.0 km, 40 min, avg HR 130, load 50',
		],
		omitted: 0,
	});
});

test('a sport filter matches part of the sport name', async () => {
	const result = await setup().run('get_sessions', { from: '2026-10-01', sport: 'run' });
	assert.equal((result as { sessions: string[] }).sessions.length, 2);
});

test('session detail returns the training fields and nothing personal', async () => {
	const result = await setup().run('get_session_detail', { session_id: 1 });
	assert.deepEqual(result, { averageHR: 158, hrTimeInZone_4: 1440 });
});

test('session detail for an unknown id is an error', async () => {
	await assert.rejects(setup().run('get_session_detail', { session_id: 99 }), /No recorded session/);
});

test('recovery lists the nights in the range', async () => {
	const result = await setup().run('get_recovery', {});
	assert.deepEqual((result as { nights: string[] }).nights, [
		'Wednesday 2026-11-11 resting HR 43, HRV 99 ms, sleep 7.8 h, sleep score 89',
	]);
});

test('weekly totals group sessions by week and kind of sport', async () => {
	const result = await setup().run('get_weekly_totals', { from: '2026-10-26', to: '2026-11-01' });
	assert.deepEqual((result as { weeks: string[] }).weeks, [
		'Monday 2026-10-26 running: sessions 2, 1.5 h, 16.0 km, load 200',
		'Monday 2026-10-26 swimming: sessions 1, 0.5 h, 1.5 km, load 30',
	]);
});

test('training load ends on the last day asked', async () => {
	const result = await setup().run('get_training_load', { from: '2026-11-01', to: '2026-11-03' });
	const days = (result as { days: string[] }).days;
	assert.equal(days.length, 3);
	assert.ok(days.at(-1)?.startsWith('Tuesday 2026-11-03 fitness '));
});

test('training load refuses more than 400 days at once', async () => {
	await assert.rejects(setup().run('get_training_load', { from: '2024-01-01' }), /at most 400 days/);
});

test('a remembered note is saved', async () => {
	const { store, run } = setup();
	await run('remember_note', { note: 'Runna runs on Tuesday' });
	assert.deepEqual(await store.notes(), [{ id: 1, created_on: today, note: 'Runna runs on Tuesday' }]);
});

test('an empty note is refused', async () => {
	await assert.rejects(setup().run('remember_note', { note: '  ' }), /note is required/);
});

test('a forgotten note is gone', async () => {
	const { store, run } = setup();
	await run('remember_note', { note: 'Left knee niggle' });
	assert.deepEqual(await run('forget_note', { note_id: 1 }), { removed: true });
	assert.deepEqual(await store.notes(), []);
});

test('the plan lists planned sessions from today on', async () => {
	const result = await setup().run('get_plan', {});
	assert.deepEqual((result as { plan: string[] }).plan, [
		'plan 10 Friday 2026-11-13 running "Threshold" 60 min, hard, from coach',
	]);
});

test('a proposed new session waits for an answer and leaves the plan alone', async () => {
	const { store, run } = setup();
	const result = await run('propose_new_session', session);
	assert.deepEqual(result, {
		proposal_id: 1,
		proposed: 'Add "Easy swim" on Monday 16 November, 40 min easy swimming',
		status: 'Waiting for the athlete to accept or decline in the app. The plan is unchanged until then.',
		warnings: [],
		replaced: [],
	});
	assert.equal((await store.plan('2026-11-16', '2026-11-16')).length, 0);
});

test('a new proposal replaces a waiting one for the same day from an earlier answer and says so', async () => {
	const { store } = setup();
	await toolRunner({ store, today, batch: 'monday' })('propose_new_session', session);
	const result = await toolRunner({ store, today, batch: 'tuesday' })('propose_new_session', {
		...session,
		title: 'Steady swim',
	});
	assert.equal((await store.proposal(1))?.status, 'replaced');
	assert.deepEqual((result as { replaced: unknown }).replaced, [
		{ proposal_id: 1, proposed: 'Add "Easy swim" on Monday 16 November, 40 min easy swimming' },
	]);
});

test('a proposal keeps its reason for the athlete', async () => {
	const { store, run } = setup();
	await run('propose_new_session', session);
	assert.equal((await store.proposal(1))?.reason, 'Asked');
});

test('a session cannot be proposed in the past', async () => {
	await assert.rejects(setup().run('propose_new_session', { ...session, date: '2026-11-11' }), /Past days/);
});

test('a proposal needs a reason', async () => {
	await assert.rejects(setup().run('propose_new_session', { ...session, reason: '' }), /reason is required/);
});

test('a hard session next to another hard day carries a warning', async () => {
	const hard = { ...session, date: '2026-11-14', sport: 'running', intensity: 'hard' };
	const result = await setup().run('propose_new_session', hard);
	assert.deepEqual((result as { warnings: string[] }).warnings, [
		'Another hard session is planned the day before or after',
	]);
});

test('a proposed change says what changes and leaves the session as it was', async () => {
	const { store, run } = setup();
	const result = await run('propose_session_change', {
		plan_id: 10,
		intensity: 'easy',
		duration_min: 40,
		reason: 'Low HRV',
	});
	assert.equal(
		(result as { proposed: string }).proposed,
		'Change "Threshold" on Friday 13 November: minutes 60 to 40; intensity hard to easy',
	);
	assert.equal((await store.planned(10))?.intensity, 'hard');
});

test('a change without any changed field is refused', async () => {
	await assert.rejects(
		setup().run('propose_session_change', { plan_id: 10, reason: 'x' }),
		/at least one field/,
	);
});

test('a change to a past session cannot be proposed', async () => {
	await assert.rejects(
		setup().run('propose_session_change', { plan_id: 9, intensity: 'easy', reason: 'x' }),
		/Past sessions/,
	);
});

test('a change to an unknown session is an error', async () => {
	await assert.rejects(
		setup().run('propose_session_change', { plan_id: 99, intensity: 'easy', reason: 'x' }),
		/No planned session/,
	);
});

test('a proposed removal names the session', async () => {
	const result = await setup().run('propose_session_removal', { plan_id: 10, reason: 'Sick' });
	assert.equal(
		(result as { proposed: string }).proposed,
		'Remove "Threshold" on Friday 13 November, running',
	);
});

test('an unknown tool is an error', async () => {
	await assert.rejects(setup().run('launch_rocket', {}), /no tool called launch_rocket/);
});

test('a read-only run refuses to file proposals and still reads and draws', async () => {
	const store = memoryStore(athlete, today);
	const run = toolRunner({ store, today }, true);
	await assert.rejects(
		run('propose_session_removal', { plan_id: 1, reason: 'test' }),
		/cannot propose plan changes here/,
	);
	assert.equal((await store.proposals(today)).length, athlete.proposals.length);
	assert.ok(await run('get_plan', {}));
});
