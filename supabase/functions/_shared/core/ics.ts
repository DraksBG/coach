export type CalendarEvent = { date: string; summary: string; description: string };

const unfold = (text: string): string[] => text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);

const plain = (value: string): string =>
	value
		.replace(/\\n/gi, '\n')
		.replace(/\\([,;\\])/g, '$1')
		.trim();

const dateOf = (value: string): string | null => {
	const day = /^(\d{4})(\d{2})(\d{2})/.exec(value);
	return day ? `${day[1]}-${day[2]}-${day[3]}` : null;
};

const fieldsOf = (lines: readonly string[]): Map<string, string> =>
	new Map(
		lines.flatMap((line): [string, string][] => {
			const colon = line.indexOf(':');
			const name = line.slice(0, colon).split(';')[0]?.toUpperCase();
			return colon > 0 && name ? [[name, line.slice(colon + 1)]] : [];
		}),
	);

export const icsEvents = (text: string): CalendarEvent[] =>
	unfold(text)
		.join('\n')
		.split('BEGIN:VEVENT')
		.slice(1)
		.flatMap((block) => {
			const fields = fieldsOf((block.split('END:VEVENT')[0] ?? '').split('\n'));
			const date = dateOf(fields.get('DTSTART') ?? '');
			const summary = plain(fields.get('SUMMARY') ?? '');
			return date && summary ? [{ date, summary, description: plain(fields.get('DESCRIPTION') ?? '') }] : [];
		});
