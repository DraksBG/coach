export type Step = { text: string; seconds: number | null };

const UNIT: Record<string, number> = { min: 60, sec: 1, s: 1, мин: 60, сек: 1 };

const TIME = /(\d+(?:\.\d+)?)\s*(?:(min|sec|мин|сек)[a-zа-я]*|(s))(?![a-zа-я])/iu;
const REPEAT = /^(\d+)\s*[x×х]\s*(.+)$/iu;
const REST =
	/^(.*?)[,;]\s*(\d+(?:\.\d+)?\s*(?:min|sec|s|мин|сек)[^,;]*?)(?:\s+(?:between|rest|recovery|почивка))?$/iu;

const secondsIn = (text: string): number | null => {
	const [, amount, word, letter] = TIME.exec(text) ?? [];
	const unit = word ?? letter;
	return amount && unit ? Math.round(Number(amount) * (UNIT[unit.toLowerCase()] ?? 60)) : null;
};

const step = (text: string): Step => ({ text, seconds: secondsIn(text) });

const unroll = (count: number, body: string): Step[] => {
	const [, work = body, rest] = REST.exec(body) ?? [];
	return Array.from({ length: count }, (_, i) => i + 1).flatMap((rep) => [
		{ text: `Rep ${rep} of ${count}: ${work.trim()}`, seconds: secondsIn(work) },
		...(rest && rep < count ? [step(`Recovery: ${rest.trim()}`)] : []),
	]);
};

const lineSteps = (line: string): Step[] => {
	const [, count, body] = REPEAT.exec(line) ?? [];
	return count && body ? unroll(Number(count), body) : [step(line)];
};

export const sessionSteps = (details: string): Step[] =>
	details
		.split(/\n|(?<=\.)\s+(?=\p{Lu})/u)
		.map((line) => line.trim().replace(/\.$/, ''))
		.filter(Boolean)
		.flatMap(lineSteps);
