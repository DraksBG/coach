import { expect, test, type Page } from '@playwright/test';
import {
	clippedChips,
	conversationShare,
	placeholderProblems,
	spareRoom,
	startInView,
	wrappedValues,
} from './fit';
import { coveredControls } from './layout';
import { SCREENS } from './screens';

const ROW_ACCEPT = /^Accept (Add|Change|Remove) "/;
const DAY_CELL = /^[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]+, \d+ sessions?$/;
const SPARE = 1.08;

const coach = (page: Page) => page.getByRole('button', { name: 'Ask the coach', exact: true });

const send = async (page: Page, text: string) => {
	await page.getByRole('textbox', { name: 'Message your coach' }).fill(text);
	await page.getByRole('button', { name: 'Send message' }).click();
};

for (const screen of SCREENS) {
	test(`${screen.name}: values stay on one line, chips stay whole and nothing is covered`, async ({
		page,
	}) => {
		await page.goto(screen.path);
		await expect(page.getByText(screen.shows).first()).toBeVisible();
		expect(await wrappedValues(page), 'stat values on more than one line or cut off').toEqual([]);
		expect(await clippedChips(page), 'chips cut at an edge').toEqual([]);
		expect(await coveredControls(page), 'controls or text covered').toEqual([]);
	});
}

test('day cells on Today and Plan are at least 44 points wide', async ({ page }) => {
	for (const path of ['/', '/plan']) {
		await page.goto(path);
		const cells = page.getByRole('button', { name: DAY_CELL });
		await expect(cells.first()).toBeVisible();
		const narrow = await cells.evaluateAll((all) =>
			all
				.map((el) => ({ name: el.getAttribute('aria-label'), box: el.getBoundingClientRect() }))
				.filter(({ box }) => box.width < 44 || box.height < 44)
				.map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`),
		);
		expect(narrow, path).toEqual([]);
	}
});

test('labels beside buttons keep room for a wider system font', async ({ page }) => {
	await page.goto('/');
	expect(await spareRoom(page.getByText('How is my form?', { exact: true }))).toBeGreaterThan(SPARE);
	await page.goto('/plan');
	expect(await spareRoom(page.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/ }))).toBeGreaterThan(SPARE);
});

test('placeholders read as examples and fit their fields', async ({ page }) => {
	for (const [path, shows] of [
		['/strength', 'Add a set'],
		['/settings', 'Sign out'],
		['/recovery', 'Add trip'],
		['/goals', 'New goal'],
		['/session/1000', 'How did you feel?'],
		['/coach', 'Good morning'],
	] as const) {
		await page.goto(path);
		await expect(page.getByText(shows).first()).toBeVisible();
		expect(await placeholderProblems(page), path).toEqual([]);
	}
	await page.goto('/strength');
	await expect(page.getByText('Leave the weight empty for bodyweight exercises.')).toBeVisible();
});

test('the chat folds waiting proposals into one row that opens and folds again', async ({ page }) => {
	await page.goto('/coach');
	await expect(page.getByText('3 proposals wait for your answer')).toBeVisible();
	await expect(page.getByRole('button', { name: ROW_ACCEPT })).toHaveCount(0);
	await page.getByRole('button', { name: 'Review', exact: true }).click();
	await expect(page.getByRole('button', { name: ROW_ACCEPT })).toHaveCount(3);
	await page.getByRole('button', { name: 'Hide', exact: true }).click();
	await expect(page.getByRole('button', { name: ROW_ACCEPT })).toHaveCount(0);
});

test('the chat keeps a third of the screen for talk and opens a new answer at its start', async ({
	page,
}) => {
	await page.goto('/coach');
	await expect(page.getByText('Keep the warm-up easy')).toBeVisible();
	expect(await conversationShare(page)).toBeGreaterThanOrEqual(1 / 3);
	await send(page, 'Give me a long answer');
	const reply = page.getByText(/^Demo coach: here is a long answer/);
	await expect(reply).toBeVisible();
	await expect.poll(() => startInView(reply)).toBe(true);
});

test('the form check is an icon button in the message row', async ({ page }) => {
	await page.goto('/coach');
	const check = await page
		.getByRole('button', { name: 'Check my running form from a video or photos' })
		.boundingBox();
	const box = await page.getByRole('textbox', { name: 'Message your coach' }).boundingBox();
	expect(check && box && Math.abs(check.y + check.height / 2 - (box.y + box.height / 2))).toBeLessThan(4);
	expect(check?.width).toBeLessThan(60);
});

test('an unknown address shows a page that leads back to Today', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => (message.type() === 'error' ? errors.push(message.text()) : undefined));
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto('/nope');
	await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
	await expect(page.getByText('Sitemap')).toHaveCount(0);
	await expect(coach(page)).toBeVisible();
	await page.getByRole('button', { name: 'Back to Today' }).click();
	await expect(page.getByText('Readiness').first()).toBeVisible();
	expect(errors).toEqual([]);
});

test('the Body Battery chart names both of its lines beside it', async ({ page }) => {
	await page.goto('/recovery');
	const chart = await page.getByRole('img', { name: /^Body Battery high and low/ }).boundingBox();
	for (const name of ['Highest of the day', 'Lowest of the day']) {
		const item = await page.getByText(name, { exact: true }).boundingBox();
		expect(chart && item && item.y - (chart.y + chart.height)).toBeLessThan(48);
		expect(chart && item && item.y).toBeGreaterThan((chart?.y ?? 0) + (chart?.height ?? 0) - 1);
	}
});

test('the coach button floats beside the tab bar or sits in the sidebar and reads as current in the chat', async ({
	page,
	isMobile,
}) => {
	await page.goto('/');
	await expect(page.getByText('Readiness').first()).toBeVisible();
	const button = await coach(page).boundingBox();
	if (isMobile) {
		const bar = await page.getByRole('tablist').boundingBox();
		expect(button && bar && Math.abs(button.y - bar.y)).toBeLessThan(1);
		expect(button && bar && Math.abs(button.height - bar.height)).toBeLessThan(1);
		expect(button && bar && button.x - (bar.x + bar.width)).toBeGreaterThanOrEqual(0);
		const scrollEnd = await page.evaluate(() =>
			Math.max(
				...[...document.querySelectorAll('*')]
					.filter((el) => getComputedStyle(el).overflowY === 'auto')
					.map((el) => el.getBoundingClientRect().bottom),
			),
		);
		expect(button && scrollEnd >= button.y + button.height).toBe(true);
	} else {
		const last = await page.getByRole('link', { name: 'Goals' }).boundingBox();
		expect(button && last && button.y > last.y && button.x + button.width <= 256).toBe(true);
	}
	await coach(page).click();
	await expect(coach(page)).toHaveAttribute('aria-current', 'page');
});
