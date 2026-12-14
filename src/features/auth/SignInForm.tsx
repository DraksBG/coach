import { useState } from 'react';
import Button from '@/ui/Button';
import ErrorNote from '@/ui/ErrorNote';
import Field from '@/ui/Field';
import Text from '@/ui/Text';
import { MODES, type Mode } from '@/features/auth/modes';
import { useSignIn } from '@/features/auth/useSignIn';

const SignInForm = () => {
	const [mode, setMode] = useState<Mode>('signIn');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const signIn = useSignIn();
	const look = MODES[mode];
	const switchMode = () => {
		signIn.reset();
		setMode(look.other);
	};
	return (
		<>
			<Text variant="heading">{look.title}</Text>
			<Field
				label="Email"
				value={email}
				onChangeText={setEmail}
				keyboardType="email-address"
				autoCapitalize="none"
				autoComplete="email"
			/>
			<Field
				label="Password"
				value={password}
				onChangeText={setPassword}
				secureTextEntry
				autoCapitalize="none"
				autoComplete={look.password}
			/>
			{signIn.error ? <ErrorNote text={signIn.error.message} /> : null}
			{signIn.data?.needsConfirmation ? (
				<Text variant="small" tone="muted">
					Check your email and open the link we sent, then sign in.
				</Text>
			) : null}
			<Button
				variant="primary"
				label={look.action}
				disabled={signIn.isPending || !email || !password}
				onPress={() => signIn.mutate({ mode, email, password })}
			/>
			<Button variant="quiet" label={look.switchLabel} onPress={switchMode} />
		</>
	);
};

export default SignInForm;
