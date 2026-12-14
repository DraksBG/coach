import { ASK_MARK } from '@core/coach/reply';

const DEMO_CHART =
	'[[chart]]{"title":"Weekly running","unit":"km","kind":"bar","labels":["20 Oct","27 Oct","3 Nov","10 Nov"],"series":[{"name":"Running","values":[38,41,36.5,29]}]}';

const DEMO_ASKS = '[[ask]]What should I eat before it?\n[[ask]]How hard should it feel?';

const DEMO_LONG_ASK = 'How should I change the long run on Sunday if my legs still feel heavy then?';

const DEMO_LONG_ANSWER = [
	'Demo coach: here is a long answer, so you can see where a reply starts.',
	'Your week has three key sessions: the threshold intervals today, the zone 2 ride on Friday and the long run on Sunday. Everything else is there to help you recover between them.',
	'Keep the easy days truly easy. Your heart rate on the last two easy runs drifted into zone 3 in the second half, which means they cost more than they should and leave less for the intervals.',
	'For the intervals, warm up for fifteen minutes, then run five reps of six minutes at threshold with two minutes of easy jogging between them. Stop after four if the pace feels harder than usual by the third rep.',
	'On Sunday, start the long run slower than you think you need to and let the last twenty minutes come up to steady. Take a gel every forty minutes and drink to thirst.',
	'If your HRV stays below its normal range for another night, swap the intervals for an easy forty minutes and we move them to Thursday.',
].join('\n\n');

const REPLIES: readonly { when: RegExp; reply: string }[] = [
	{ when: /long answer/i, reply: DEMO_LONG_ANSWER },
	{ when: /chart|show/i, reply: `Here is your weekly running distance.\n\n${DEMO_CHART}` },
	{ when: /long follow-up/i, reply: `Demo coach: keep Sunday easy.\n\n${ASK_MARK}${DEMO_LONG_ASK}` },
];

export const demoReply = (text: string): string =>
	REPLIES.find((entry) => entry.when.test(text))?.reply ??
	`Demo coach: I read "${text.replaceAll(ASK_MARK, '')}" and your data.\n\n${DEMO_ASKS}`;
