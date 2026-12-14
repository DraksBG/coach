import type { Block } from './loop.ts';

const MAX_IMAGES = 4;
const MAX_BASE64 = 600_000;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

export const imageBlocks = (input: unknown): Block[] => {
	const list = Array.isArray(input) ? input : [];
	if (list.length > MAX_IMAGES) {
		throw new Error(`Attach at most ${MAX_IMAGES} pictures`);
	}
	return list.map((item) => {
		const row = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
		const data = typeof row.data === 'string' ? row.data : '';
		const type = typeof row.type === 'string' ? row.type : '';
		if (!TYPES.includes(type) || !data || data.length > MAX_BASE64 || !BASE64.test(data)) {
			throw new Error('Each picture must be a JPEG, PNG or WebP under 450 KB');
		}
		return { type: 'image', source: { type: 'base64', media_type: type, data } };
	});
};
