const UTF8_STEPS = [0x80, 0x800, 0x10000] as const;

const utf8Size = (char: string) => {
	const code = char.codePointAt(0) ?? 0;
	return UTF8_STEPS.filter((step) => code >= step).length + 1;
};

export const splitChunks = (value: string, maxBytes: number) => {
	const parts: string[] = [];
	let part = '';
	let size = 0;
	for (const char of value) {
		const length = utf8Size(char);
		if (size + length > maxBytes) {
			parts.push(part);
			part = '';
			size = 0;
		}
		part += char;
		size += length;
	}
	return [...parts, part];
};

export const joinChunks = (parts: readonly (string | null)[]) => {
	if (parts.length === 0 || parts.some((part) => part === null)) {
		return null;
	}
	return parts.join('');
};

export type Generation = 'a' | 'b';

export type Pointer = { generation: Generation; count: number };

export const formatPointer = ({ generation, count }: Pointer) => `${generation}:${count}`;

export const parsePointer = (raw: string | null): Pointer | null => {
	const [generation, count, ...rest] = (raw ?? '').split(':');
	const chunks = Number(count);
	if (
		(generation !== 'a' && generation !== 'b') ||
		rest.length > 0 ||
		!Number.isInteger(chunks) ||
		chunks < 1
	) {
		return null;
	}
	return { generation, count: chunks };
};

export const nextGeneration = (current: Pointer | null): Generation =>
	current?.generation === 'a' ? 'b' : 'a';

export const chunkKey = (key: string, part: string) => `${key.replace(/[^A-Za-z0-9._-]/g, '_')}.${part}`;
