import Card from '@/ui/Card';
import SignInForm from '@/features/auth/SignInForm';
import FormPage from '@/features/session/FormPage';

const SignInScreen = () => (
	<FormPage title="Coach" text="Your training, read from Garmin and turned into a plan that adapts to you.">
		<Card>
			<SignInForm />
		</Card>
	</FormPage>
);

export default SignInScreen;
