import SignInScreen from '@/features/auth/SignInScreen';
import Gate from '@/features/session/Gate';

const SignInRoute = () => (
	<Gate need="signed-out">
		<SignInScreen />
	</Gate>
);

export default SignInRoute;
