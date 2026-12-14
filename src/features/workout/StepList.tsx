import type { Step } from '@core/steps';
import { StyleSheet, View } from 'react-native';
import Card from '@/ui/Card';
import { duration } from '@/ui/format';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type StepListProps = {
	steps: readonly Step[];
	current: number;
	done: boolean;
};

const toneOf = (index: number, current: number, done: boolean) => {
	if (done || index < current) {
		return 'muted' as const;
	}
	return index === current ? ('accent' as const) : ('ink' as const);
};

const StepList = ({ steps, current, done }: StepListProps) => (
	<Card>
		<Text variant="heading">Steps</Text>
		<Rows>
			{steps.map((step, index) => (
				<View key={`${index}-${step.text}`} style={styles.row}>
					<View style={styles.text}>
						<Text tone={toneOf(index, current, done)}>{step.text}</Text>
					</View>
					<Text variant="number" tone={toneOf(index, current, done)}>
						{step.seconds === null ? '' : duration(step.seconds)}
					</Text>
				</View>
			))}
		</Rows>
	</Card>
);

export default StepList;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0 },
});
