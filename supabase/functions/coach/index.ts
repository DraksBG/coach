import { decisionOf } from '../_shared/core/coach/request.ts';
import { admin, authorise } from '../_shared/server/clients.ts';
import {
	answerProposals,
	ask,
	dailyCheck,
	evaluate,
	eveningCheck,
	weeklyReview,
} from '../_shared/server/coach.ts';
import { debrief } from '../_shared/server/debrief.ts';
import { fail, json, messageOf, serve } from '../_shared/server/http.ts';

const MAX_LENGTH = 4000;

type Body = {
	text?: unknown;
	images?: unknown;
	debrief?: unknown;
	evening?: unknown;
	daily?: unknown;
	weekly?: unknown;
	evals?: unknown;
	decide?: unknown;
};

const textOf = (value: unknown): string => {
	const text = typeof value === 'string' ? value.trim() : '';
	return text && text.length <= MAX_LENGTH ? text : fail(400, 'Write a message of up to 4,000 characters');
};

const asked = <T>(read: () => T): T => {
	try {
		return read();
	} catch (error) {
		return fail(400, messageOf(error));
	}
};

serve('POST', async (req) => {
	await authorise(req);
	const body: Body = await req.json().catch(() => ({}));
	if (body.evals === true) {
		return json(await evaluate());
	}
	if (body.daily === true) {
		return json(await dailyCheck(admin()));
	}
	if (body.weekly === true) {
		return json(await weeklyReview(admin()));
	}
	if (body.debrief === true) {
		return json(await debrief(admin()));
	}
	if (body.evening === true) {
		return json(await eveningCheck(admin()));
	}
	if (body.decide !== undefined) {
		return json(
			await answerProposals(
				admin(),
				asked(() => decisionOf(body.decide)),
			),
		);
	}
	return json(await ask(admin(), textOf(body.text), body.images));
});
