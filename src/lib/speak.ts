import * as Speech from 'expo-speech';

export const speak = (text: string) => {
	void Speech.stop();
	Speech.speak(text);
};

export const hush = () => {
	void Speech.stop();
};
