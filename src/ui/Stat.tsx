import { StyleSheet, View } from 'react-native';
import { statParts } from '@/ui/statValue';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type StatProps = {
	value: string;
	label: string;
};

const Stat = ({ value, label }: StatProps) => {
	const { runs, under } = statParts(value);
	return (
		<View testID="stat-value" style={styles.stat}>
			<Text variant="number" fit>
				{runs.map((run, index) =>
					run.number ? (
						run.text
					) : (
						<Text key={`${index}${run.text}`} variant="small">
							{run.text}
						</Text>
					),
				)}
			</Text>
			{under ? <Text variant="small">{under}</Text> : null}
			<Text variant="small" tone="muted">
				{label}
			</Text>
		</View>
	);
};

export default Stat;

const styles = StyleSheet.create({
	stat: { gap: space.xxs },
});
