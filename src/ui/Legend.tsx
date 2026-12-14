import { StyleSheet, View } from 'react-native';
import Text from '@/ui/Text';
import { size, space } from '@/ui/theme';

type LegendProps = {
	items: readonly { label: string; color: string }[];
};

const Legend = ({ items }: LegendProps) => (
	<View style={styles.legend}>
		{items.map((item) => (
			<View key={item.label} style={styles.item}>
				<View style={[styles.swatch, { backgroundColor: item.color }]} />
				<Text variant="small" tone="muted">
					{item.label}
				</Text>
			</View>
		))}
	</View>
);

export default Legend;

const styles = StyleSheet.create({
	legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xl - space.xs, rowGap: space.xs },
	item: { flexDirection: 'row', alignItems: 'center', gap: space.sm - space.xxs },
	swatch: { width: size.swatch, height: size.rule },
});
