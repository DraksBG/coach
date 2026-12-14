import { StyleSheet, View } from 'react-native';
import { keys } from '@/data/keys';
import Card from '@/ui/Card';
import ErrorNote from '@/ui/ErrorNote';
import { fullDate } from '@/ui/format';
import IconButton from '@/ui/IconButton';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';

const NotesCard = () => {
	const notes = useDataQuery(keys.notes, (data) => data.notes.all());
	const remove = useDataMutation((data, id: number) => data.notes.remove(id), [keys.notes]);
	return (
		<Card>
			<Text variant="heading">What the coach remembers</Text>
			<Text tone="muted">
				{notes.data?.length || notes.error
					? 'The coach reads these notes before every answer. Remove any that are no longer true.'
					: 'Nothing yet. The coach saves a note when you tell it something worth keeping.'}
			</Text>
			<Rows>
				{(notes.data ?? []).map((note) => (
					<View key={note.id} style={styles.row}>
						<View style={styles.text}>
							<Text>{note.note}</Text>
							<Text variant="small" tone="muted">
								{fullDate(note.createdOn)}
							</Text>
						</View>
						<IconButton icon="close" label={`Forget: ${note.note}`} onPress={() => remove.mutate(note.id)} />
					</View>
				))}
			</Rows>
			{(notes.error ?? remove.error) ? (
				<ErrorNote text={(notes.error ?? remove.error)?.message ?? ''} />
			) : null}
		</Card>
	);
};

export default NotesCard;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0, gap: space.xxs },
});
