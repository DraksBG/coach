import * as SecureStore from 'expo-secure-store';
import {
	chunkKey,
	formatPointer,
	joinChunks,
	nextGeneration,
	parsePointer,
	splitChunks,
	type Pointer,
} from '@/lib/chunks';

const CHUNK_BYTES = 1800;

export const keychainOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

const read = (key: string) => SecureStore.getItemAsync(key, keychainOptions);

const pointerKey = (key: string) => chunkKey(key, 'pointer');

const partKey = (key: string, generation: string, index: number) => chunkKey(key, `${generation}.${index}`);

const pointerOf = async (key: string) => parsePointer(await read(pointerKey(key)));

const partKeys = (key: string, pointer: Pointer | null) =>
	pointer ? Array.from({ length: pointer.count }, (_, index) => partKey(key, pointer.generation, index)) : [];

const drop = (keys: string[]) =>
	Promise.all(keys.map((name) => SecureStore.deleteItemAsync(name, keychainOptions)));

const write = async (key: string, value: string) => {
	const before = await pointerOf(key);
	const parts = splitChunks(value, CHUNK_BYTES);
	const generation = nextGeneration(before);
	await Promise.all(
		parts.map((part, index) =>
			SecureStore.setItemAsync(partKey(key, generation, index), part, keychainOptions),
		),
	);
	await SecureStore.setItemAsync(
		pointerKey(key),
		formatPointer({ generation, count: parts.length }),
		keychainOptions,
	);
	await drop(partKeys(key, before));
};

const remove = async (key: string) => {
	const before = await pointerOf(key);
	await SecureStore.deleteItemAsync(pointerKey(key), keychainOptions);
	await drop(partKeys(key, before));
};

const queues = new Map<string, Promise<void>>();

const inTurn = (key: string, change: () => Promise<void>) => {
	const next = (queues.get(key) ?? Promise.resolve()).catch(() => undefined).then(change);
	queues.set(key, next);
	return next;
};

export const keychain = {
	getItem: async (key: string) =>
		joinChunks(await Promise.all(partKeys(key, await pointerOf(key)).map(read))),
	setItem: (key: string, value: string) => inTurn(key, () => write(key, value)),
	removeItem: (key: string) => inTurn(key, () => remove(key)),
};
