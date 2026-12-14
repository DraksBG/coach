import type { Page } from '@playwright/test';

const TOUCH = 44;

const PRESSABLE = '[role=button], [role=link], [role=radio], [role=tab], [role=checkbox], input, textarea';

export const layoutProblems = (page: Page, touch: boolean): Promise<string[]> =>
	page.evaluate(
		({ min, checkTouch, pressables }) => {
			const problems: string[] = [];
			const width = document.documentElement.clientWidth;
			const name = (el: Element) =>
				(el.getAttribute('aria-label') ?? el.textContent ?? el.tagName).trim().slice(0, 50);
			for (const el of document.querySelectorAll('body *')) {
				const box = el.getBoundingClientRect();
				if (box.width === 0 || box.height === 0 || el.closest('svg')) {
					continue;
				}
				const ownText = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
				const style = getComputedStyle(el);
				if (box.right > width + 1 || box.left < -1) {
					problems.push(`off the screen: ${name(el)}`);
				}
				if (ownText && el.scrollWidth > el.clientWidth + 1) {
					problems.push(`text wider than its box: ${name(el)}`);
				}
				if (ownText && parseFloat(style.lineHeight) < parseFloat(style.fontSize)) {
					problems.push(`line shorter than its letters, iPhone clips it: ${name(el)}`);
				}
				if (checkTouch && el.matches(pressables) && (box.height < min || box.width < min)) {
					problems.push(
						`touch target under ${min}px: ${name(el)} (${Math.round(box.width)}x${Math.round(box.height)})`,
					);
				}
			}
			return [...new Set(problems)];
		},
		{ min: TOUCH, checkTouch: touch, pressables: PRESSABLE },
	);

const SCROLL_SHARES = [
	{ at: 'top', share: 0, passing: true },
	{ at: 'middle', share: 0.5, passing: true },
	{ at: 'end', share: 1, passing: false },
] as const;

const coveredAt = (page: Page, share: number, passing: boolean) =>
	page.evaluate(
		({ part, pressables, under }) => {
			for (const el of document.querySelectorAll('*')) {
				if (el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible') {
					el.scrollTop = (el.scrollHeight - el.clientHeight) * part;
				}
			}
			const floating = [...document.querySelectorAll('[data-testid^=float]')];
			const compact = document.querySelector('[data-testid=compact-title]');
			const chromeTop = Math.min(innerHeight, ...floating.map((node) => node.getBoundingClientRect().top));
			const chromeBottom = compact?.getBoundingClientRect().bottom ?? 0;
			const visibleBox = (el: Element) => {
				const chrome = compact?.contains(el) || floating.some((node) => node.contains(el));
				const floor = under && !chrome ? chromeTop : innerHeight;
				const ceiling = chrome ? 0 : chromeBottom;
				const box = el.getBoundingClientRect();
				let [left, top, right, bottom] = [box.left, box.top, box.right, box.bottom];
				for (let node = el.parentElement; node; node = node.parentElement) {
					const style = getComputedStyle(node);
					const clip = node.getBoundingClientRect();
					if (style.overflowX !== 'visible') {
						[left, right] = [Math.max(left, clip.left), Math.min(right, clip.right)];
					}
					if (style.overflowY !== 'visible') {
						[top, bottom] = [Math.max(top, clip.top), Math.min(bottom, clip.bottom)];
					}
				}
				[left, top] = [Math.max(left, 0), Math.max(top, ceiling)];
				[right, bottom] = [Math.min(right, innerWidth), Math.min(bottom, floor)];
				return { x: (left + right) / 2, y: (top + bottom) / 2, seen: right - left >= 4 && bottom - top >= 4 };
			};
			const covered: string[] = [];
			for (const el of document.querySelectorAll('body *')) {
				const ownText = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
				if (!ownText && !el.matches(pressables)) {
					continue;
				}
				const { x, y, seen } = visibleBox(el);
				if (!seen || el.closest('svg')) {
					continue;
				}
				const top = document.elementFromPoint(x, y);
				if (top && top !== el && !el.contains(top) && !top.contains(el)) {
					const name = (node: Element) =>
						(node.getAttribute('aria-label') ?? node.textContent ?? node.tagName).trim().slice(0, 50);
					covered.push(`${name(el)} under ${name(top)}`);
				}
			}
			return covered;
		},
		{ part: share, pressables: PRESSABLE, under: passing },
	);

export const coveredControls = async (page: Page): Promise<string[]> => {
	const covered: string[] = [];
	for (const { at, share, passing } of SCROLL_SHARES) {
		covered.push(...(await coveredAt(page, share, passing)).map((text) => `at the ${at}: ${text}`));
	}
	return [...new Set(covered)];
};
