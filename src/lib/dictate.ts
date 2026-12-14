type Heard = { results: ArrayLike<ArrayLike<{ transcript: string }>> };

type Recognition = {
	lang: string;
	interimResults: boolean;
	onresult: ((event: Heard) => void) | null;
	onend: (() => void) | null;
	start: () => void;
	stop: () => void;
};

type Scope = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

const maker = () => {
	const scope = globalThis as Scope;
	return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
};

export const canDictate = () => maker() !== null;

export const dictate = (onText: (text: string) => void, onEnd: () => void): (() => void) => {
	const Maker = maker();
	if (!Maker) {
		onEnd();
		return () => undefined;
	}
	const recognition = new Maker();
	recognition.lang = globalThis.navigator?.language ?? 'en-US';
	recognition.interimResults = true;
	recognition.onresult = (event) =>
		onText(
			Array.from(event.results)
				.map((result) => result[0]?.transcript ?? '')
				.join(' '),
		);
	recognition.onend = onEnd;
	recognition.start();
	return () => recognition.stop();
};
