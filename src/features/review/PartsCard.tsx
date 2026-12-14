import { partRows, type SessionPart } from '@core/parts';
import { StyleSheet, View } from 'react-native';
import Card from '@/ui/Card';
import { duration, km, pace } from '@/ui/format';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type PartsCardProps = {
	parts: readonly SessionPart[];
	running: boolean;
};

const MIN_METRES = 100;

const distanceOf = (metres: number, seconds: number, running: boolean) =>
	running ? `${km(metres)}, ${pace(seconds / (metres / 1000))}` : km(metres);

const PartsCard = ({ parts, running }: PartsCardProps) => {
	const rows = partRows(parts);
	if (rows.length < 2) {
		return null;
	}
	return (
		<Card>
			<Text variant="heading">Parts of the session</Text>
			<Rows>
				{rows.map((row) => (
					<View key={row.key} style={styles.row}>
						<View style={styles.name}>
							<Text variant="strong">{row.label}</Text>
							<Text variant="small" tone="muted">
								{row.count === 1 ? '1 part' : `${row.count} parts`}
							</Text>
						</View>
						<View style={styles.value}>
							<Text variant="strong">{duration(row.seconds)}</Text>
							<Text variant="small" tone="muted">
								{row.metres >= MIN_METRES ? distanceOf(row.metres, row.seconds, running) : 'No distance'}
							</Text>
						</View>
					</View>
				))}
			</Rows>
		</Card>
	);
};

export default PartsCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
	name: { flex: 1, minWidth: 0, gap: space.xxs },
	value: { alignItems: 'flex-end', gap: space.xxs },
});
