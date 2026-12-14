import { byExercise, setLine } from '@core/strength';
import { StyleSheet, View } from 'react-native';
import type { StrengthSet } from '@/data/types';
import Card from '@/ui/Card';
import IconButton from '@/ui/IconButton';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type DaySetsProps = {
	title: string;
	sets: readonly StrengthSet[];
	onRemove?: (id: number) => void;
};

const DaySets = ({ title, sets, onRemove }: DaySetsProps) => (
	<Card>
		<Text variant="heading">{title}</Text>
		{byExercise(sets).map((group) => (
			<View key={group.exercise} style={styles.group}>
				<Text variant="strong">{group.exercise}</Text>
				{onRemove ? (
					group.sets.map((set, index) => (
						<View key={set.id} style={styles.row}>
							<View style={styles.text}>
								<Text>
									Set {index + 1}: {setLine(set)}
								</Text>
							</View>
							<IconButton
								icon="close"
								label={`Remove set ${index + 1} of ${group.exercise}`}
								onPress={() => onRemove(set.id)}
							/>
						</View>
					))
				) : (
					<Text tone="muted">{group.sets.map(setLine).join(', ')}</Text>
				)}
			</View>
		))}
	</Card>
);

export default DaySets;

const styles = StyleSheet.create({
	group: { gap: space.xs },
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0 },
});
