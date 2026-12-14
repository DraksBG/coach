const camel = (key: string) => key.replace(/_([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());

const snake = (key: string) => key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const renameKeys = (value: object, rename: (key: string) => string): Record<string, unknown> =>
	Object.fromEntries(Object.entries(value).map(([key, item]) => [rename(key), item]));

export const toCamel = <T>(row: object): T => renameKeys(row, camel) as T;

export const toSnake = (value: object) => renameKeys(value, snake);
