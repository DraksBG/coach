export const retrying = async <T>(
	run: () => Promise<T>,
	again: (result: T) => boolean,
	waits: readonly number[],
	sleep: (ms: number) => Promise<void>,
): Promise<T> => {
	for (let attempt = 0; ; attempt += 1) {
		const wait = waits[attempt];
		try {
			const result = await run();
			if (wait === undefined || !again(result)) {
				return result;
			}
		} catch (error) {
			if (wait === undefined) {
				throw error;
			}
		}
		if (wait !== undefined) {
			await sleep(wait);
		}
	}
};

const FRESH_MS = 5 * 60_000;

export const syncDue = (lastFinishedAt: string | null, nowMs: number): boolean =>
	lastFinishedAt === null || nowMs - Date.parse(lastFinishedAt) > FRESH_MS;
