import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import { monthLabel } from '@/ui/format';
import IconButton from '@/ui/IconButton';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type MonthNavProps = {
	month: string;
	onMove: (by: number) => void;
	onToday: () => void;
};

const MonthNav = ({ month, onMove, onToday }: MonthNavProps) => (
	<View style={styles.nav}>
		<View style={styles.label}>
			<Text variant="heading">{monthLabel(month)}</Text>
		</View>
		<Button label="Today" variant="quiet" onPress={onToday} />
		<IconButton icon="back" label="Previous month" onPress={() => onMove(-1)} />
		<IconButton icon="next" label="Next month" onPress={() => onMove(1)} />
	</View>
);

export default MonthNav;

const styles = StyleSheet.create({
	nav: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
	label: { flex: 1 },
});
