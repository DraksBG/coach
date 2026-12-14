import { expect, test } from '@playwright/test';

test('the tabs open their screens', async ({ page, isMobile }) => {
	const role = isMobile ? 'tab' : 'link';
	await page.goto('/');
	for (const [tab, shows] of [
		['Plan', 'Next two weeks'],
		['Analysis', 'Training time'],
		['Goals', 'New goal'],
		['Today', 'Readiness'],
	] as const) {
		await page.getByRole(role, { name: tab }).click();
		await expect(page.getByText(shows).first()).toBeVisible();
	}
});

test('touching the charts reads out the day or the week', async ({ page }) => {
	await page.goto('/analysis');
	const bars = page.getByRole('img', { name: /Training time per week/ });
	const barBox = await bars.boundingBox();
	await page.mouse.click((barBox?.x ?? 0) + (barBox?.width ?? 0) * 0.55, (barBox?.y ?? 0) + 20);
	await expect(page.getByText(/^Week of .+: /)).toBeVisible();
	const hrv = page.getByRole('img', { name: /Overnight HRV/ });
	await hrv.scrollIntoViewIfNeeded();
	const hrvBox = await hrv.boundingBox();
	await page.mouse.click((hrvBox?.x ?? 0) + (hrvBox?.width ?? 0) / 2, (hrvBox?.y ?? 0) + 20);
	await expect(page.getByText(/^\d+ \w+ \d{4}: \d+ ms$/)).toBeVisible();
});

test('the period chips change the analysis', async ({ page }) => {
	await page.goto('/analysis');
	await page.getByRole('radio', { name: 'Year', exact: true }).click();
	await expect(page.getByText('per month')).toBeVisible();
});

const MONTH = /^[A-Z][a-z]+ \d{4}$/;

const yesterday = () => {
	const day = new Date(Date.now() - 86_400_000);
	const weekday = day.toLocaleDateString('en-GB', { weekday: 'long' });
	const month = day.toLocaleDateString('en-GB', { month: 'long' });
	return `${weekday}, ${day.getDate()} ${month}`;
};

test('the calendar moves between months and opens a session', async ({ page }) => {
	await page.goto('/plan');
	const heading = page.getByRole('heading', { name: MONTH });
	const month = (await heading.textContent()) ?? '';
	await page.getByRole('button', { name: 'Previous month' }).click();
	await expect(heading).not.toHaveText(month);
	await page.getByRole('button', { name: 'Today', exact: true }).click();
	await expect(heading).toHaveText(month);
	await page
		.getByRole('button', { name: new RegExp(`^${yesterday()}, `) })
		.first()
		.click();
	await page
		.getByRole('link', { name: /^Review / })
		.first()
		.click();
	await expect(page.getByText('How did you feel?')).toBeVisible();
	await page.getByRole('button', { name: 'Back' }).click();
	await expect(page.getByText('Next two weeks')).toBeVisible();
});

test('a goal needs a date, then appears with its countdown', async ({ page }) => {
	await page.goto('/goals');
	await page.getByRole('button', { name: 'Add goal' }).click();
	await expect(page.getByText('Write the date as 18.04.2027.')).toBeVisible();
	await page.getByRole('radio', { name: 'Marathon', exact: true }).click();
	await page.getByRole('textbox', { name: 'Name, optional' }).fill('Sofia Marathon');
	await page.getByRole('textbox', { name: 'Date' }).fill('10.10.2027');
	await page.getByRole('textbox', { name: 'Target time, optional' }).fill('3:30:00');
	await page.getByRole('button', { name: 'Add goal' }).click();
	await expect(page.getByRole('heading', { name: 'Sofia Marathon' })).toBeVisible();
	await expect(page.getByText('3:30:00', { exact: true })).toBeVisible();
});

test('a strength set is logged and can be removed', async ({ page }) => {
	await page.goto('/strength');
	await page.getByRole('textbox', { name: 'Exercise' }).fill('Deadlift');
	await page.getByRole('textbox', { name: 'Reps' }).fill('5');
	await page.getByRole('textbox', { name: 'Weight, kg' }).fill('100');
	await page.getByRole('button', { name: 'Add set' }).click();
	await expect(page.getByText('Set 1: 5 × 100 kg')).toBeVisible();
	await page.getByRole('button', { name: 'Remove set 1 of Deadlift' }).click();
	await expect(page.getByText('Set 1: 5 × 100 kg')).toHaveCount(0);
});

test('a workout counts down and moves through its steps', async ({ page }) => {
	await page.goto('/workout/1');
	await expect(page.getByText('12:00').first()).toBeVisible();
	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.getByText(/^11:5\d$/)).toBeVisible();
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(page.getByText('Step 2 of 11')).toBeVisible();
	await page.getByRole('button', { name: 'Pause' }).click();
	await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
});

test('a session review saves how the session felt', async ({ page }) => {
	await page.goto('/session/1000');
	await page.getByRole('radio', { name: 'Strong', exact: true }).click();
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
});

test("today's session starts the workout and settings open from the header", async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Start session' }).click();
	await expect(page.getByText('Step 1 of 11')).toBeVisible();
	await page.getByRole('button', { name: 'Back' }).click();
	await page.getByRole('button', { name: 'Settings' }).click();
	await expect(page.getByText('Sign out')).toBeVisible();
});

test('the chosen chip and the current tab are announced as such', async ({ page, isMobile }) => {
	await page.goto('/analysis');
	await expect(page.getByRole('radio', { name: '6 weeks' })).toHaveAttribute('aria-checked', 'true');
	await page.getByRole('radio', { name: 'Year', exact: true }).click();
	await expect(page.getByRole('radio', { name: 'Year', exact: true })).toHaveAttribute(
		'aria-checked',
		'true',
	);
	await expect(page.getByRole('radio', { name: '6 weeks' })).toHaveAttribute('aria-checked', 'false');
	if (isMobile) {
		await expect(page.getByRole('tab', { name: 'Analysis' })).toHaveAttribute('aria-selected', 'true');
	}
});

test('opening the app pulls fresh data from Garmin when the last sync is old', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText(/Garmin synced at \d\d:\d\d$/)).toBeVisible();
	await expect(page.getByText('Garmin synced at 00:01')).toHaveCount(0);
});

test('the sync button on today pulls from Garmin and says so while it runs', async ({ page }) => {
	await page.goto('/');
	const button = page.getByRole('button', { name: 'Sync with Garmin now' });
	await expect(button).toBeEnabled();
	await button.click();
	await expect(page.getByText(/Syncing with Garmin$/)).toBeVisible();
	await expect(button).toBeDisabled();
	await expect(page.getByText(/Garmin synced at \d\d:\d\d$/)).toBeVisible();
	await expect(button).toBeEnabled();
});
