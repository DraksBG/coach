import type { Locator, Page } from '@playwright/test';

export const scrollMain = (page: Page, share: number) =>
	page.evaluate((part) => {
		for (const el of document.querySelectorAll('*')) {
			if (el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible') {
				el.scrollTop = (el.scrollHeight - el.clientHeight) * part;
			}
		}
	}, share);

export const scrollBy = (page: Page, offset: number) =>
	page.evaluate((by) => {
		const main = [...document.querySelectorAll('*')]
			.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY))
			.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
		if (main) {
			main.scrollTop += by;
		}
		return main?.scrollTop ?? -1;
	}, offset);

export const mainScrollTop = (page: Page) =>
	page.evaluate(
		() =>
			[...document.querySelectorAll('*')]
				.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY))
				.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0]?.scrollTop ?? -1,
	);

export const bandProblems = (page: Page) =>
	page.evaluate(() => {
		const main = [...document.querySelectorAll('*')]
			.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY))
			.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
		const bar = document.querySelector('[role=tablist]')?.getBoundingClientRect();
		const coach = document.querySelector('[aria-label="Ask the coach"]')?.getBoundingClientRect();
		if (!main || !bar || !coach) {
			return ['no tab bar'];
		}
		const inside = (box: DOMRect, x: number, y: number) =>
			x >= box.left - 1 && x <= box.right + 1 && y >= box.top - 1 && y <= box.bottom + 1;
		const rows = [bar.top + bar.height / 2, bar.bottom + 4, innerHeight - 2];
		const problems: string[] = [];
		for (const y of rows) {
			for (let x = 1; x < innerWidth; x += 4) {
				if (inside(bar, x, y) || inside(coach, x, y)) {
					continue;
				}
				const hit = document.elementFromPoint(x, y);
				if (!hit || !main.contains(hit)) {
					problems.push(`${Math.round(x)},${Math.round(y)}`);
				}
			}
		}
		return problems;
	});

export const glassLook = (target: Locator) =>
	target.evaluate((el) => {
		let node: Element | null = el;
		while (node && getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)') {
			node = node.parentElement;
		}
		const style = node ? getComputedStyle(node) : null;
		return { fill: style?.backgroundColor ?? '', blur: style?.backdropFilter ?? '' };
	});

export const lastClearOfChrome = (page: Page) =>
	page.evaluate(() => {
		const pressable =
			'[role=button], [role=link], [role=radio], [role=tab], [role=checkbox], input, textarea';
		const floating = [...document.querySelectorAll('[data-testid^=float]')];
		const chromeTop = Math.min(innerHeight, ...floating.map((el) => el.getBoundingClientRect().top));
		const main = [...document.querySelectorAll('*')]
			.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY))
			.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
		const content = [...(main?.querySelectorAll('*') ?? [])].filter((el) => {
			const box = el.getBoundingClientRect();
			const ownText = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
			return box.height > 0 && (ownText || el.matches(pressable)) && !el.closest('svg');
		});
		const last = content.sort(
			(a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom,
		)[0];
		if (!last) {
			return 'no content found';
		}
		const box = last.getBoundingClientRect();
		const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
		const name = (last.getAttribute('aria-label') ?? last.textContent ?? '').trim().slice(0, 40);
		if (box.bottom > chromeTop + 0.5) {
			return `${name} ends at ${Math.round(box.bottom)}, under the floating bar at ${Math.round(chromeTop)}`;
		}
		return hit && (hit === last || last.contains(hit)) ? 'clear' : `${name} is covered`;
	});

export const titleOpacities = (page: Page, offset: number) =>
	page.evaluate(
		(by) =>
			new Promise<string[]>((resolve) => {
				const seen: string[] = [];
				const started = performance.now();
				const main = [...document.querySelectorAll('*')]
					.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY))
					.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
				if (main) {
					main.scrollTop = by;
				}
				const sample = () => {
					const words = document.querySelector('[data-testid=compact-title]')?.firstElementChild;
					seen.push(words ? getComputedStyle(words).opacity : 'none');
					if (performance.now() - started < 500) {
						requestAnimationFrame(sample);
						return;
					}
					resolve(seen);
				};
				requestAnimationFrame(sample);
			}),
		offset,
	);

export const watchFieldColours = (page: Page) =>
	page.addInitScript(() => {
		const seen = new Set<string>();
		Object.assign(window, { fieldColours: seen });
		const record = () => {
			for (const stop of document.querySelectorAll('radialGradient stop:first-child')) {
				seen.add(stop.getAttribute('stop-color') ?? '');
			}
		};
		new MutationObserver(record).observe(document, { subtree: true, childList: true, attributes: true });
	});

export const fieldColours = (page: Page) =>
	page.evaluate(() => [...((window as unknown as { fieldColours?: Set<string> }).fieldColours ?? [])]);

export const countMediaListeners = (page: Page) =>
	page.addInitScript(() => {
		const counts: Record<string, number> = {};
		Object.assign(window, { mediaListeners: counts });
		const proto = MediaQueryList.prototype;
		const add = proto.addEventListener;
		proto.addEventListener = function (this: MediaQueryList, ...args: Parameters<typeof add>) {
			counts[this.media] = (counts[this.media] ?? 0) + 1;
			return add.apply(this, args);
		};
	});

export const mediaListeners = (page: Page, feature: string) =>
	page.evaluate(
		(name) =>
			Object.entries((window as unknown as { mediaListeners: Record<string, number> }).mediaListeners)
				.filter(([media]) => media.includes(name))
				.reduce((sum, [, count]) => sum + count, 0),
		feature,
	);

export const shadowRoom = (page: Page) =>
	page.evaluate(() => {
		const thread = document.querySelector('[data-testid=thread]')?.getBoundingClientRect();
		const buttons = [...document.querySelectorAll('[aria-label="Follow-up questions"] [role=button]')];
		if (!thread || !buttons.length) {
			return ['no follow-up questions'];
		}
		const problems: string[] = [];
		for (const button of buttons) {
			let glass: Element | null = button;
			while (glass && getComputedStyle(glass).backdropFilter === 'none') {
				glass = glass.parentElement;
			}
			const box = (glass ?? button).getBoundingClientRect();
			const left = box.left - thread.left >= 24 || thread.left <= 0.5;
			const right = thread.right - box.right >= 24 || thread.right >= innerWidth - 0.5;
			if (!left || !right) {
				problems.push(
					`${(button.textContent ?? '').slice(0, 30)}: ${left ? '' : 'left '}${right ? '' : 'right'}`,
				);
			}
		}
		return problems;
	});

export const titleOverlaps = (page: Page, title: string) =>
	page.evaluate(async (name) => {
		const frames = () =>
			new Promise((done) =>
				requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))),
			);
		const main = [...document.querySelectorAll('*')]
			.filter((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY))
			.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
		const block = [...document.querySelectorAll('[role=heading]')].find(
			(el) => el.textContent === name,
		)?.parentElement;
		if (!main || !block) {
			return ['no large title'];
		}
		const end = block.getBoundingClientRect().bottom + main.scrollTop + 40;
		const overlaps: string[] = [];
		let appeared = false;
		for (let at = 0; at <= end; at += 3) {
			main.scrollTop = at;
			await frames();
			const capsule = document.querySelector('[data-testid=compact-title]')?.getBoundingClientRect();
			const box = block.getBoundingClientRect();
			appeared = appeared || capsule !== undefined;
			if (
				capsule &&
				capsule.bottom > box.top &&
				capsule.top < box.bottom &&
				capsule.right > box.left &&
				capsule.left < box.right
			) {
				overlaps.push(`overlaps at ${at}`);
			}
		}
		return appeared ? overlaps : ['the compact title never appeared'];
	}, title);
