import { expect, test, type Page } from '@playwright/test';
import { layoutProblems } from './layout';

const openCoach = (page: Page) => page.getByRole('button', { name: 'Ask the coach', exact: true }).click();

const ROW_ACCEPT = /^Accept (Add|Change|Remove) "/;

const review = (page: Page) => page.getByRole('button', { name: 'Review', exact: true }).click();

const send = async (page: Page, text: string) => {
	await page.getByRole('textbox', { name: 'Message your coach' }).fill(text);
	await page.getByRole('button', { name: 'Send message' }).click();
};

const skipStrength = async (page: Page) => {
	await page.goto('/workout/2');
	await page.getByRole('button', { name: 'Skip this session' }).click();
	await expect(page.getByText('Next two weeks')).toBeVisible();
};

const goToday = (page: Page, desktop: boolean) =>
	desktop
		? page.getByRole('link', { name: 'Today' }).click()
		: page.getByRole('tab', { name: 'Today' }).click();

test('the morning review is on Today before the chat is opened', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText('Good morning. You slept 7.6 hours')).toBeVisible();
});

test('each proposal shows once in the chat and the message box stays on screen', async ({ page }) => {
	await page.goto('/coach');
	await review(page);
	await expect(page.getByRole('button', { name: ROW_ACCEPT })).toHaveCount(3);
	const box = await page.getByRole('textbox', { name: 'Message your coach' }).boundingBox();
	const height = page.viewportSize()?.height ?? 0;
	expect(box && box.y + box.height <= height).toBe(true);
	await expect(page.getByText('Keep the warm-up easy')).toBeInViewport();
});

test('a proposal keeps its steps folded until asked for', async ({ page }) => {
	await page.goto('/coach');
	await expect(page.getByText('55 min steady in zone 2')).toHaveCount(0);
	await expect(page.getByText('Your week has no ride yet')).toHaveCount(0);
	await review(page);
	await page.getByRole('button', { name: /^Add "Zone 2 ride"/ }).click();
	await expect(page.getByText('55 min steady in zone 2')).toBeVisible();
});

test('asking about form from Today answers on Today and in the chat', async ({ page, isMobile }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'How is my form?' }).click();
	await expect(page.getByText('Demo coach: I read "How is my form today').first()).toBeVisible();
	await openCoach(page);
	await expect(page.getByText('Demo coach: I read "How is my form today').first()).toBeVisible();
	await expect(
		page.getByText('How is my form today, and what does it mean for my training?', { exact: true }),
	).toBeVisible();
	await page.goBack();
	await goToday(page, !isMobile);
	await expect(page.getByText('Demo coach: I read "How is my form today').first()).toBeVisible();
});

test('a message sent in the chat gets a reply and clears the box', async ({ page }) => {
	await page.goto('/coach');
	const box = page.getByRole('textbox', { name: 'Message your coach' });
	await box.fill('Plan my next week');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(page.getByText('Demo coach: I read "Plan my next week"')).toBeVisible();
	await expect(box).toHaveValue('');
});

test('accepting a proposal clears the cards left over from earlier answers', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText('The coach proposes')).toHaveCount(3);
	await page.getByRole('button', { name: 'Accept', exact: true }).first().click();
	await expect(page.getByText('The coach proposes')).toHaveCount(1);
	await expect(page.getByText(/^Add "Zone 2 ride" on /)).toBeVisible();
	await expect(page.getByText(/^Add "Recovery swim"/)).toHaveCount(0);
});

test('declining a proposal removes only that card', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Decline' }).first().click();
	await expect(page.getByText('The coach proposes')).toHaveCount(2);
});

test('proposal cards name the day in words', async ({ page }) => {
	await page.goto('/coach');
	await review(page);
	await expect(page.getByText(/^Change "Strength" on [A-Z][a-z]+day \d{1,2} [A-Z][a-z]+$/)).toBeVisible();
	await expect(page.getByText(/\d{4}-\d\d-\d\d/)).toHaveCount(0);
});

test('the last coach answer offers follow-up questions that send themselves', async ({ page }) => {
	await page.goto('/coach');
	await send(page, 'Plan my next week');
	await expect(page.getByText('Demo coach: I read "Plan my next week"')).toBeVisible();
	await expect(page.getByText('[[ask]]')).toHaveCount(0);
	await expect(page.getByRole('list', { name: 'Follow-up questions' }).getByRole('listitem')).toHaveCount(2);
	await page.getByRole('button', { name: 'How hard should it feel?' }).click();
	await expect(page.getByText('Demo coach: I read "How hard should it feel?"')).toBeVisible();
	await expect(page.getByRole('button', { name: 'How hard should it feel?' })).toHaveCount(1);
});

test('asking to see numbers draws a chart in the chat', async ({ page }) => {
	await page.goto('/coach');
	await page.getByRole('textbox', { name: 'Message your coach' }).fill('Show my weekly running');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(page.getByText('Weekly running', { exact: true })).toBeVisible();
	await expect(page.getByRole('img', { name: /Weekly running: Running, 4 points/ })).toBeVisible();
	await expect(page.getByText('[[chart]]')).toHaveCount(0);
});

test('running form can be checked from a picture', async ({ page }) => {
	await page.goto('/coach');
	const chooser = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Check my running form from a video or photos' }).click();
	const png = Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
		'base64',
	);
	await (await chooser).setFiles([{ name: 'side.png', mimeType: 'image/png', buffer: png }]);
	await expect(page.getByText('Demo coach: I looked at 1 pictures of your running.')).toBeVisible();
});

test('the coach card on Today shows the reply without its question markers', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'How is my form?' }).click();
	await expect(page.getByText('Demo coach: I read "How is my form today').first()).toBeVisible();
	await expect(page.getByText('[[ask]]')).toHaveCount(0);
	await expect(page.getByText('What should I eat before it?')).toHaveCount(0);
});

test('a question marker the athlete types stays text and never becomes a button', async ({ page }) => {
	await page.goto('/coach');
	await send(page, '[[ask]]Is this a button?');
	await expect(page.getByText('Demo coach: I read "Is this a button?"')).toBeVisible();
	await expect(page.getByText('[[ask]]Is this a button?', { exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Is this a button?' })).toHaveCount(0);
});

test('a long follow-up question wraps inside its button and stays on the screen', async ({
	page,
	hasTouch,
}) => {
	await page.goto('/coach');
	await send(page, 'Give me a long follow-up');
	const ask = page.getByRole('button', { name: /^How should I change the long run on Sunday/ });
	await expect(ask).toBeVisible();
	expect(await layoutProblems(page, hasTouch === true)).toEqual([]);
});

test('each proposal row names its proposal on Accept and Decline', async ({ page }) => {
	await page.goto('/coach');
	await review(page);
	await expect(page.getByRole('button', { name: /^Accept Add "Zone 2 ride" on / })).toBeVisible();
	await expect(page.getByRole('button', { name: /^Decline Add "Zone 2 ride" on / })).toBeVisible();
	await expect(page.getByRole('button', { name: /^Add "Zone 2 ride" on / })).toHaveAttribute(
		'aria-expanded',
		'false',
	);
});

test('while accept all runs no single proposal can be answered', async ({ page }) => {
	await page.goto('/coach');
	await review(page);
	await page.getByRole('button', { name: 'Accept all' }).click();
	await expect(page.getByRole('button', { name: /^Decline Add "Zone 2 ride"/ })).toBeDisabled();
	await expect(page.getByRole('button', { name: ROW_ACCEPT })).toHaveCount(0);
});

test('accepting a change of a session that was skipped clears its card and says why', async ({ page }) => {
	await skipStrength(page);
	await expect(page.getByText('The coach proposes')).toHaveCount(3);
	await page.getByRole('button', { name: 'Accept', exact: true }).first().click();
	await expect(
		page.getByText('That proposal no longer applies: the session it changes is no longer in the plan.'),
	).toBeVisible();
	await expect(page.getByText(/^Change "Strength" on /)).toHaveCount(0);
	await expect(page.getByText('The coach proposes')).toHaveCount(2);
});

test('accept all says which change it could not apply and why', async ({ page }) => {
	await skipStrength(page);
	await page.getByRole('button', { name: 'Accept all' }).click();
	await expect(page.getByText(/^1 change could not be applied:\s+Change "Strength" on /)).toBeVisible();
	await expect(page.getByText('The coach proposes')).toHaveCount(0);
});
