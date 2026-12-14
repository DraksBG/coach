import { router } from 'expo-router';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import Text from '@/ui/Text';

const NotFoundScreen = () => (
	<Screen top>
		<PageHeader title="Page not found" />
		<Card>
			<Text>There is nothing at this address, so the link may be old or mistyped.</Text>
			<Button variant="primary" label="Back to Today" onPress={() => router.replace('/')} />
		</Card>
	</Screen>
);

export default NotFoundScreen;
