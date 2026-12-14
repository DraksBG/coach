import { expect, test, type Page } from '@playwright/test';

const LOOKS = {
	light: { page: 'rgb(242, 242, 247)', card: 'rgb(255, 255, 255)', ink: 'rgb(0, 0, 0)' },
	dark: { page: 'rgb(0, 0, 0)', card: 'rgb(28, 28, 30)', ink: 'rgb(255, 255, 255)' },
} as const;

type Scheme = keyof typeof LOOKS;

const looksOf = (page: Page, heading: string) =>
	page
		.getByText(heading, { exact: true })
		.first()
		.evaluate((el) => {
			const filled = (node: Element | null): Element | null => {
				if (!node || getComputedStyle(node).backgroundColor !== 'rgba(0, 0, 0, 0)') {
					return node;
				}
				return filled(node.parentElement);
			};
			const fill = (node: Element | null) => (node ? getComputedStyle(node).backgroundColor : '');
			const card = filled(el);
			const root = getComputedStyle(document.documentElement);
			return {
				scheme: root.colorScheme,
				page: root.backgroundColor,
				screen: fill(filled(card?.parentElement ?? null)),
				card: fill(card),
				ink: getComputedStyle(el).color,
			};
		});

const expectLooks = (page: Page, heading: string, scheme: Scheme) =>
	expect.poll(() => looksOf(page, heading)).toEqual({ scheme, screen: LOOKS[scheme].page, ...LOOKS[scheme] });

const choose = async (page: Page, appearance: string) => {
	const radio = page.getByRole('radiogroup', { name: 'Appearance' }).getByRole('radio', { name: appearance });
	await radio.scrollIntoViewIfNeeded();
	await radio.click();
	await expect(radio).toHaveAttribute('aria-checked', 'true');
};

for (const scheme of ['light', 'dark'] as const) {
	test(`the app is ${scheme} when the device prefers ${scheme}`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: scheme });
		await page.goto('/');
		await expectLooks(page, 'Recent sessions', scheme);
	});
}

test('the app switches as soon as the device switches', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	await expectLooks(page, 'Recent sessions', 'light');
	await page.emulateMedia({ colorScheme: 'dark' });
	await expectLooks(page, 'Recent sessions', 'dark');
});

test('a chosen appearance wins over the device at once and after a reload', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/settings');
	await choose(page, 'Dark');
	await expectLooks(page, 'Appearance', 'dark');
	await page.reload();
	await expectLooks(page, 'Appearance', 'dark');
	await page.emulateMedia({ colorScheme: 'dark' });
	await choose(page, 'Light');
	await expectLooks(page, 'Appearance', 'light');
	await page.reload();
	await expectLooks(page, 'Appearance', 'light');
	await choose(page, 'System');
	await expectLooks(page, 'Appearance', 'dark');
	await page.reload();
	await expectLooks(page, 'Appearance', 'dark');
});

test('the page has the chosen colours before the app has loaded', async ({ page }) => {
	await page.route('**/*.js', (route) => route.abort());
	await page.emulateMedia({ colorScheme: 'dark' });
	const root = () =>
		page.evaluate(() => {
			const style = getComputedStyle(document.documentElement);
			return [style.colorScheme, style.backgroundColor];
		});
	await page.goto('/');
	expect(await root()).toEqual(['dark', LOOKS.dark.page]);
	await page.addInitScript(() => localStorage.setItem('appearance', 'light'));
	await page.reload();
	expect(await root()).toEqual(['light', LOOKS.light.page]);
});
