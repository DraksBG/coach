import { expect, test } from '@playwright/test';
import { layoutProblems } from './layout';
import { SCREENS } from './screens';

for (const scheme of ['light', 'dark'] as const) {
	test.describe(scheme, () => {
		test.use({ colorScheme: scheme });

		for (const screen of SCREENS) {
			test(`${screen.name} loads clean and fits the screen`, async ({ page, hasTouch }) => {
				const errors: string[] = [];
				page.on('console', (message) =>
					message.type() === 'error' ? errors.push(message.text()) : undefined,
				);
				page.on('pageerror', (error) => errors.push(error.message));
				await page.goto(screen.path);
				await expect(page.getByText(screen.shows).first()).toBeVisible();
				expect(errors).toEqual([]);
				expect(await layoutProblems(page, hasTouch === true)).toEqual([]);
			});
		}
	});
}
