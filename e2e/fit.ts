import type { Locator, Page } from '@playwright/test';

export const wrappedValues = (page: Page): Promise<string[]> =>
	page.evaluate(() => {
		const ownText = (el: Element) =>
			[...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
		const rounded = [...document.querySelectorAll('body *')].filter(
			(el) => ownText(el) && getComputedStyle(el).fontFamily.includes('ui-rounded'),
		);
		const hooked = [...document.querySelectorAll('[data-testid=stat-value] > :first-child')];
		const problems: string[] = [];
		for (const el of new Set([...hooked, ...rounded])) {
			const box = el.getBoundingClientRect();
			if (box.width === 0) {
				continue;
			}
			const lines = Math.round(box.height / parseFloat(getComputedStyle(el).lineHeight));
			if (lines > 1) {
				problems.push(`on ${lines} lines: ${el.textContent}`);
			}
			if (el.scrollWidth > el.clientWidth + 1) {
				problems.push(`cut off: ${el.textContent}`);
			}
		}
		return problems;
	});

export const clippedChips = (page: Page): Promise<string[]> =>
	page.evaluate(() => {
		const width = document.documentElement.clientWidth;
		const clipped: string[] = [];
		for (const chip of document.querySelectorAll('[role=radio], [role=checkbox]')) {
			const box = chip.getBoundingClientRect();
			let cut = box.width > 0 && (box.left < -1 || box.right > width + 1);
			for (let node = chip.parentElement; node && box.width > 0 && !cut; node = node.parentElement) {
				const outer = node.getBoundingClientRect();
				cut =
					getComputedStyle(node).overflowX !== 'visible' &&
					(box.left < outer.left - 1 || box.right > outer.right + 1);
			}
			if (cut) {
				clipped.push((chip.getAttribute('aria-label') ?? chip.textContent ?? '').trim());
			}
		}
		return clipped;
	});

export const placeholderProblems = (page: Page): Promise<string[]> =>
	page.evaluate(() => {
		const problems: string[] = [];
		const pen = document.createElement('canvas').getContext('2d');
		for (const field of document.querySelectorAll('input[placeholder], textarea[placeholder]')) {
			const text = field.getAttribute('placeholder') ?? '';
			const style = getComputedStyle(field);
			const room = field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
			if (pen) {
				pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
				if (pen.measureText(text).width > room) {
					problems.push(`cut off: ${text}`);
				}
			}
			if (!text.startsWith('e.g. ') && text.split(' ').length < 3) {
				problems.push(`reads as a value: ${text}`);
			}
		}
		return problems;
	});

export const spareRoom = (text: Locator) =>
	text.evaluate((el) => {
		const range = document.createRange();
		range.selectNodeContents(el);
		const parent = el.parentElement ?? el;
		const style = getComputedStyle(parent);
		const room = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
		const lines = Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
		return lines === 1 ? room / range.getBoundingClientRect().width : 0;
	});

export const conversationShare = (page: Page) =>
	page.getByTestId('thread').evaluate((thread) => {
		const box = thread.getBoundingClientRect();
		const floating = [...document.querySelectorAll('[data-testid^=float]')];
		const view = {
			top: box.top,
			bottom: Math.min(box.bottom, ...floating.map((el) => el.getBoundingClientRect().top)),
		};
		const visible = (el: Element) => {
			const part = el.getBoundingClientRect();
			return Math.max(0, Math.min(part.bottom, view.bottom) - Math.max(part.top, view.top));
		};
		const proposals = [...(thread.firstElementChild?.children ?? [])].filter((el) =>
			el.textContent?.includes('for your answer'),
		);
		const taken = proposals.reduce((sum, el) => sum + visible(el), 0);
		return (visible(thread) - taken) / innerHeight;
	});

export const startInView = (text: Locator) =>
	text.evaluate((el, threadId) => {
		const thread = document.querySelector(`[data-testid=${threadId}]`)?.getBoundingClientRect();
		const floating = [...document.querySelectorAll('[data-testid^=float]')];
		const floor = Math.min(thread?.bottom ?? 0, ...floating.map((node) => node.getBoundingClientRect().top));
		const box = el.getBoundingClientRect();
		const line = parseFloat(getComputedStyle(el).lineHeight);
		return thread !== undefined && box.top >= thread.top - 1 && box.top + line <= floor + 1;
	}, 'thread');
