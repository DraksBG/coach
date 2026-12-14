import { expect, test, type Locator, type Page } from '@playwright/test';
import {
	bandProblems,
	countMediaListeners,
	fieldColours,
	glassLook,
	lastClearOfChrome,
	mainScrollTop,
	mediaListeners,
	scrollBy,
	scrollMain,
	shadowRoom,
	titleOpacities,
	titleOverlaps,
	watchFieldColours,
} from './glass';
import { SCREENS } from './screens';

const FILLS = {
	light: {
		glass: 'rgba(255, 255, 255, 0.72)',
		bar: 'rgba(255, 255, 255, 0.92)',
		solid: 'rgb(255, 255, 255)',
	},
	dark: { glass: 'rgba(28, 28, 30, 0.72)', bar: 'rgba(28, 28, 30, 0.88)', solid: 'rgb(28, 28, 30)' },
} as const;

const reduceTransparency = async (page: Page, scheme: keyof typeof FILLS) => {
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Emulation.setEmulatedMedia', {
		features: [
			{ name: 'prefers-reduced-transparency', value: 'reduce' },
			{ name: 'prefers-color-scheme', value: scheme },
		],
	});
};

const openToday = async (page: Page) => {
	await page.goto('/');
	await expect(page.getByText('Readiness').first()).toBeVisible();
};

const compact = (page: Page) => page.getByTestId('compact-title');

test('the tab bar floats over the page with no band anywhere beside or below it', async ({
	page,
	isMobile,
}) => {
	test.skip(!isMobile, 'wide screens use the sidebar');
	await openToday(page);
	await scrollMain(page, 0.5);
	expect(await bandProblems(page), 'points beside or below the bar that are not the page').toEqual([]);
});

test('the page shows through the tab bar', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'wide screens use the sidebar');
	await openToday(page);
	const bar = await page.getByRole('tablist').boundingBox();
	const spot = {
		x: Math.round((bar?.x ?? 0) + (bar?.width ?? 0) / 2),
		y: Math.round((bar?.y ?? 0) + 2),
		width: 2,
		height: 2,
	};
	const under = (color: string) =>
		page.evaluate((fill) => {
			for (const el of document.querySelectorAll('*')) {
				if (
					['auto', 'scroll'].includes(getComputedStyle(el).overflowY) &&
					el.clientHeight > innerHeight / 2
				) {
					(el as HTMLElement).style.background = fill;
					for (const child of el.querySelectorAll('*')) {
						(child as HTMLElement).style.visibility = 'hidden';
					}
				}
			}
		}, color);
	await under('rgb(255, 0, 0)');
	const red = await page.screenshot({ clip: spot, scale: 'css' });
	await under('rgb(0, 0, 255)');
	const blue = await page.screenshot({ clip: spot, scale: 'css' });
	expect(red.equals(blue), 'the bar looks the same over red and over blue').toBe(false);
});

for (const scheme of ['light', 'dark'] as const) {
	test(`${scheme}: glass is frosted with the theme fill, and solid when transparency is reduced`, async ({
		page,
		isMobile,
	}) => {
		await page.emulateMedia({ colorScheme: scheme });
		await openToday(page);
		const targets: { target: Locator; fill: string }[] = [
			{ target: page.getByRole('button', { name: 'Sync with Garmin now' }), fill: FILLS[scheme].glass },
		];
		if (isMobile) {
			targets.push({ target: page.getByRole('tablist'), fill: FILLS[scheme].bar });
		}
		for (const { target, fill } of targets) {
			const look = await glassLook(target);
			expect(look.fill).toBe(fill);
			expect(look.blur).toContain('blur(');
		}
		await reduceTransparency(page, scheme);
		await page.reload();
		await expect(page.getByText('Readiness').first()).toBeVisible();
		for (const { target } of targets) {
			expect(await glassLook(target)).toEqual({ fill: FILLS[scheme].solid, blur: 'none' });
		}
	});
}

test('reduced transparency is watched once for the whole app', async ({ page }) => {
	await countMediaListeners(page);
	await openToday(page);
	expect(await mediaListeners(page, 'reduced-transparency')).toBe(1);
});

for (const screen of SCREENS) {
	test(`${screen.name}: the last thing on the page scrolls clear of the floating bar`, async ({ page }) => {
		await page.goto(screen.path);
		await expect(page.getByText(screen.shows).first()).toBeVisible();
		await scrollMain(page, 1);
		await expect.poll(() => lastClearOfChrome(page)).toBe('clear');
	});
}

test('the scrim comes as the large title reaches the top, the compact title once it is gone, and neither stays at the top', async ({
	page,
}) => {
	await page.goto('/analysis');
	await expect(page.getByRole('heading', { name: 'Training time' })).toBeVisible();
	await expect(compact(page)).toHaveCount(0);
	await expect(page.getByTestId('scroll-scrim')).toHaveCount(0);
	await scrollBy(page, 30);
	await expect(page.getByTestId('scroll-scrim')).toHaveCount(1);
	await expect(compact(page)).toHaveCount(0);
	const seen = await titleOpacities(page, 120);
	await expect(compact(page)).toHaveText('Analysis');
	expect(seen.at(-1)).toBe('1');
	expect(
		seen.some((value) => value !== '0' && value !== '1' && value !== 'none'),
		'it fades',
	).toBe(true);
	await scrollMain(page, 0);
	await expect(compact(page)).toHaveCount(0);
	await expect(page.getByTestId('scroll-scrim')).toHaveCount(0);
});

test('the compact title appears without a fade when motion is reduced', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/analysis');
	await expect(page.getByRole('heading', { name: 'Training time' })).toBeVisible();
	const seen = await titleOpacities(page, 120);
	expect(seen.at(-1)).toBe('1');
	expect(seen.filter((value) => value !== '1' && value !== 'none')).toEqual([]);
});

test('tapping the compact title scrolls to the top and presses nothing under it', async ({ page }) => {
	await openToday(page);
	const start = page.getByRole('button', { name: 'Start session' });
	await scrollBy(page, 200);
	await expect(compact(page)).toBeVisible();
	const title = await compact(page).boundingBox();
	const button = await start.boundingBox();
	const middle = {
		x: (title?.x ?? 0) + (title?.width ?? 0) / 2,
		y: (title?.y ?? 0) + (title?.height ?? 0) / 2,
	};
	await scrollBy(page, (button?.y ?? 0) + (button?.height ?? 0) / 2 - middle.y);
	const moved = await start.boundingBox();
	expect(
		moved && middle.x > moved.x && middle.x < moved.x + moved.width,
		'the button sits under the title',
	).toBe(true);
	expect(
		moved && middle.y > moved.y && middle.y < moved.y + moved.height,
		'the button sits under the title',
	).toBe(true);
	await page.mouse.click(middle.x, middle.y);
	await expect.poll(() => mainScrollTop(page)).toBe(0);
	await expect(page.getByText('Step 1 of 11')).toHaveCount(0);
	expect(new URL(page.url()).pathname).toBe('/');
});

for (const [path, title] of [
	['/', 'Today'],
	['/session/1000', 'Easy run'],
	['/strength', 'Strength log'],
] as const) {
	test(`${title}: the compact title never sits on the large title`, async ({ page }) => {
		await page.goto(path);
		await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
		expect(await titleOverlaps(page, title)).toEqual([]);
	});
}

test('focus never lands under the floating chrome', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'wide screens have no tab bar');
	await openToday(page);
	const bar = await page.getByRole('tablist').boundingBox();
	const form = page.getByRole('button', { name: 'How is my form?' });
	const button = await form.boundingBox();
	await scrollBy(page, (button?.y ?? 0) - (bar?.y ?? 0) - 10);
	const hidden = await form.boundingBox();
	expect(hidden && hidden.y, 'the button starts under the bar').toBeGreaterThan(bar?.y ?? 0);
	await form.focus();
	const focused = await form.boundingBox();
	expect(focused && focused.y + focused.height).toBeLessThanOrEqual(bar?.y ?? 0);
});

test('the field on Today keeps one colour from its first frame', async ({ page }) => {
	await watchFieldColours(page);
	await openToday(page);
	await page.waitForTimeout(500);
	expect(await fieldColours(page)).toHaveLength(1);
});

test('the message box floats above the tab bar and the talk runs under it', async ({ page, isMobile }) => {
	await page.goto('/coach');
	await expect(page.getByText('Keep the warm-up easy')).toBeVisible();
	const dock = await page.getByTestId('float-composer').boundingBox();
	const thread = await page.getByTestId('thread').boundingBox();
	expect(dock && thread && thread.y + thread.height).toBeGreaterThan((dock?.y ?? 0) + (dock?.height ?? 0));
	expect((await glassLook(page.getByRole('textbox', { name: 'Message your coach' }))).blur).toContain(
		'blur(',
	);
	if (isMobile) {
		const bar = await page.getByRole('tablist').boundingBox();
		expect(dock && bar && dock.y + dock.height).toBeLessThanOrEqual(bar?.y ?? 0);
	}
});

test('the chat runs edge to edge, so glass shadows are not cut at its side', async ({ page }) => {
	await page.goto('/coach');
	await page.getByRole('textbox', { name: 'Message your coach' }).fill('Plan my next week');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(page.getByRole('button', { name: 'How hard should it feel?' })).toBeVisible();
	expect(await shadowRoom(page)).toEqual([]);
});
