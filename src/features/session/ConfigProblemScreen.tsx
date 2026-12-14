import ErrorNote from '@/ui/ErrorNote';
import Screen from '@/ui/Screen';

type ConfigProblemScreenProps = {
	text: string;
};

const ConfigProblemScreen = ({ text }: ConfigProblemScreenProps) => (
	<Screen top>
		<ErrorNote text={text} />
	</Screen>
);

export default ConfigProblemScreen;
