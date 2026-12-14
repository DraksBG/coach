import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

const SHOW = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';

const HIDE = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

export const useKeyboardOpen = () => {
	const [open, setOpen] = useState(false);
	useEffect(() => {
		const listeners = [
			Keyboard.addListener(SHOW, () => setOpen(true)),
			Keyboard.addListener(HIDE, () => setOpen(false)),
		];
		return () => listeners.forEach((listener) => listener.remove());
	}, []);
	return open;
};
