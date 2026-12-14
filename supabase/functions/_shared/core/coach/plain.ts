const MARKS: readonly (readonly [RegExp, string])[] = [
	[/\*\*(.+?)\*\*/g, '$1'],
	[/__(.+?)__/g, '$1'],
	[/`([^`\n]+)`/g, '$1'],
	[/^#{1,6}\s+/gm, ''],
];

export const plainText = (text: string): string =>
	MARKS.reduce((result, [pattern, plain]) => result.replace(pattern, plain), text);
