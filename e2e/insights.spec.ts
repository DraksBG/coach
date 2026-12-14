import { expect, test } from '@playwright/test';

test('today warns when HRV has been low for several nights', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText('Recovery watch')).toBeVisible();
	await expect(page.getByText(/below your normal range for 3 nights/)).toBeVisible();
});

test('analysis shows how much of the plan was done and the efficiency trend', async ({ page }) => {
	await page.goto('/analysis');
	await expect(page.getByText('Plan followed')).toBeVisible();
	await expect(page.getByText(/planned in the last 8 weeks were done/)).toBeVisible();
	await expect(page.getByText('Running efficiency')).toBeVisible();
});

test('a session review breaks the session into parts and compares it', async ({ page }) => {
	await page.goto('/session/1000');
	await expect(page.getByText('Parts of the session')).toBeVisible();
	await expect(page.getByText('Warm-up', { exact: true })).toBeVisible();
	await expect(page.getByText('Against a similar session')).toBeVisible();
	await page.getByRole('button', { name: 'Open the earlier session' }).click();
	await expect(page).not.toHaveURL(/session\/1000$/);
});

test('strength progress follows the picked exercise', async ({ page }) => {
	await page.goto('/strength');
	await expect(page.getByText('Strength progress')).toBeVisible();
	const exercises = page.getByRole('radiogroup', { name: 'Exercise to chart' }).getByRole('radio');
	await exercises.nth(1).click();
	await expect(exercises.nth(1)).toHaveAttribute('aria-checked', 'true');
	await expect(page.getByText('Since', { exact: false }).first()).toBeVisible();
});

test('a goal shows its training block and race splits', async ({ page }) => {
	await page.goto('/goals');
	await expect(page.getByText(/^This week is /).first()).toBeVisible();
	await page.getByRole('button', { name: 'Show race splits' }).first().click();
	await expect(page.getByText('21.1 km').first()).toBeVisible();
	await expect(page.getByRole('button', { name: 'Ask for a taper and race-day plan' }).first()).toBeVisible();
});

test('a coach note is listed and can be forgotten', async ({ page }) => {
	await page.goto('/settings');
	await expect(page.getByText('Runs with Runna on Tuesday, Thursday and Sunday')).toBeVisible();
	await page.getByRole('button', { name: /^Forget: Runs with Runna/ }).click();
	await expect(page.getByText('Runs with Runna on Tuesday, Thursday and Sunday')).toHaveCount(0);
});

test('a planned run shows the forecast and what to change for it', async ({ page }) => {
	await page.goto('/workout/1');
	await expect(page.getByText('Weather that day')).toBeVisible();
	await expect(page.getByText(/^Windy/)).toBeVisible();
});

test('recovery is one tap away in the menu', async ({ page, isMobile }) => {
	await page.goto('/');
	await expect(page.getByText('Your body may be fighting something')).toBeVisible();
	await page.getByRole(isMobile ? 'tab' : 'link', { name: 'Recovery' }).click();
	await expect(page).toHaveURL(/\/recovery$/);
	await expect(page.getByText('Recovery watch')).toBeVisible();
	await expect(page.getByText(/In bed by \d\d:\d\d to wake at your usual \d\d:\d\d/)).toBeVisible();
	await expect(page.getByText('Body Battery and stress')).toBeVisible();
	await expect(page.getByText(/^Deep \dh \d\dm$/)).toBeVisible();
});

test('analysis shows running form and the best efforts of each season', async ({ page }) => {
	await page.goto('/analysis');
	await expect(page.getByText('Running form and power')).toBeVisible();
	const readings = page.getByRole('radiogroup', { name: 'Form reading' }).getByRole('radio');
	await readings.filter({ hasText: 'Power per beat' }).click();
	await expect(page.getByText(/Watts for each heartbeat/)).toBeVisible();
	await expect(page.getByText('Best efforts by season')).toBeVisible();
});

test('a run review shows its form readings and power zones', async ({ page }) => {
	await page.goto('/session/1000');
	await expect(page.getByText('Grade-adjusted pace')).toBeVisible();
	await expect(page.getByText('Time in power zones')).toBeVisible();
});

test('recovery keeps a habit journal with the effect of each habit', async ({ page }) => {
	await page.goto('/recovery');
	await expect(page.getByText(/^Alcohol: HRV .* the morning after, over 4 days\.$/)).toBeVisible();
	const sauna = page.getByRole('checkbox', { name: 'Sauna' });
	await sauna.click();
	await expect(sauna).toHaveAttribute('aria-checked', 'true');
});

test('a trip across time zones is added and listed', async ({ page }) => {
	await page.goto('/recovery');
	await page.getByLabel('Arrive').fill('20.12.2027');
	await page.getByLabel('Leave').fill('27.12.2027');
	await page.getByLabel('Hours ahead (+) or behind (-) home').fill('+5');
	await page.getByRole('button', { name: 'Add trip' }).click();
	await expect(page.getByText(/\+5 h, 5 days to adapt/)).toBeVisible();
});

test('a day can be marked short or closed for training', async ({ page }) => {
	await page.goto('/plan');
	const day = page.getByRole('button', { name: /: Free$/ }).first();
	const name = await day.getAttribute('aria-label');
	await day.click();
	await expect(page.getByRole('button', { name: (name ?? '').replace('Free', 'Short') })).toBeVisible();
	await expect(page.getByRole('button', { name: /: No training$/ })).toHaveCount(1);
});

test('goals show the season with priorities', async ({ page }) => {
	await page.goto('/goals');
	await expect(page.getByText('Season', { exact: true })).toBeVisible();
	await expect(page.getByText(/^A, main race: Plovdiv Half Marathon/)).toBeVisible();
	await expect(page.getByText(/^B, tune-up: City 10 km/)).toBeVisible();
});

test('a long planned session gets a fueling plan', async ({ page }) => {
	await page.goto('/workout/4');
	await expect(page.getByText('Fuel and drink')).toBeVisible();
	await expect(page.getByText(/g of carbohydrate per hour/)).toBeVisible();
});

test('gear counts kilometres and new gear can be added', async ({ page }) => {
	await page.goto('/settings');
	await expect(page.getByText(/^\d+ km of 700, since /)).toBeVisible();
	await page.getByLabel('Name', { exact: true }).fill('Race shoes');
	await page.getByRole('button', { name: 'Add gear' }).click();
	await expect(page.getByText('Race shoes')).toBeVisible();
});

test('the strength log shows muscle load', async ({ page }) => {
	await page.goto('/strength');
	await expect(page.getByText('Muscle load this week')).toBeVisible();
	await expect(page.getByText('Quads', { exact: true })).toBeVisible();
});

test('analysis has a report that can be shared', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
	await page.goto('/analysis');
	await expect(page.getByText('Report', { exact: true })).toBeVisible();
	await page
		.getByRole('radiogroup', { name: 'Report period' })
		.getByRole('radio', { name: 'This year' })
		.click();
	await expect(page.getByText('Active days')).toBeVisible();
});

test("a session review carries the coach's debrief", async ({ page }) => {
	await page.goto('/session/1000');
	await expect(page.getByText("Coach's debrief")).toBeVisible();
	await expect(page.getByText(/^A steady aerobic run/)).toBeVisible();
});
