import { expect, test } from '@playwright/test';

test('analysis shows training paces and race predictions', async ({ page }) => {
	await page.goto('/analysis');
	await expect(page.getByText('Your paces')).toBeVisible();
	await expect(page.getByText('Threshold', { exact: true })).toBeVisible();
	await expect(page.getByText('Race predictions')).toBeVisible();
});

test('a typed 5 km time is saved and refused when it is not a time', async ({ page }) => {
	await page.goto('/settings');
	const field = page.getByRole('textbox', { name: 'Current 5 km time, optional' });
	await field.fill('fast');
	await page.getByRole('button', { name: 'Save preferences' }).click();
	await expect(page.getByText('Write the 5 km time as 24:30')).toBeVisible();
	await field.fill('24:30');
	await page.getByRole('radio', { name: '4', exact: true }).click();
	await page.getByRole('button', { name: 'Save preferences' }).click();
	await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
});

test('time off is added, listed and removed', async ({ page }) => {
	await page.goto('/settings');
	await page.getByRole('radio', { name: 'Not at 100%' }).click();
	await page.getByRole('textbox', { name: 'First day' }).fill('20.12.2030');
	await page.getByRole('textbox', { name: 'Last day' }).fill('24.12.2030');
	await page.getByRole('button', { name: 'Add time off' }).click();
	await expect(page.getByText('20 Dec 2030 to 24 Dec 2030')).toBeVisible();
	await page.getByRole('button', { name: /^Remove Not at 100%/ }).click();
	await expect(page.getByText('20 Dec 2030 to 24 Dec 2030')).toHaveCount(0);
});

test('a planned session can be moved to another day and skipped', async ({ page }) => {
	await page.goto('/workout/2');
	const days = page.getByRole('radiogroup', { name: 'Move it to another day' }).getByRole('radio');
	await days.nth(3).click();
	await expect(days.nth(3)).toHaveAttribute('aria-checked', 'true');
	await page.getByRole('button', { name: 'Skip this session' }).click();
	await expect(page.getByText('Next two weeks')).toBeVisible();
	await expect(page.getByRole('link', { name: /^Open Strength/ })).toHaveCount(0);
});

test('accept all clears every proposal', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Accept all' }).click();
	await expect(page.getByText('The coach proposes')).toHaveCount(0);
});
