import { StyleSheet } from 'react-native';
import ErrorNote from '@/ui/ErrorNote';
import Glass from '@/ui/Glass';
import Text from '@/ui/Text';
import { radius, space } from '@/ui/theme';

type ChatNotesProps = {
	error?: string;
	problem?: string;
	looking: boolean;
};

const ChatNotes = ({ error, problem, looking }: ChatNotesProps) => (
	<>
		{error ? <ErrorNote text={error} /> : null}
		{problem ? <ErrorNote text={problem} /> : null}
		{looking ? (
			<Glass style={styles.status}>
				<Text variant="small" tone="muted">
					The coach is looking at your form
				</Text>
			</Glass>
		) : null}
	</>
);

export default ChatNotes;

const styles = StyleSheet.create({
	status: {
		alignSelf: 'flex-start',
		borderRadius: radius.round,
		paddingHorizontal: space.md,
		paddingVertical: space.xs,
	},
});
