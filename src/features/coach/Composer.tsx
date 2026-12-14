import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { feedback } from '@/ui/feedback';
import Glass from '@/ui/Glass';
import Icon from '@/ui/Icon';
import IconButton from '@/ui/IconButton';
import { family, font, radius, size, space, useTheme } from '@/ui/theme';

type ComposerProps = {
	value: string;
	onChange: (text: string) => void;
	onSend: () => void;
	busy: boolean;
	mic?: { listening: boolean; toggle: () => void };
	check?: { busy: boolean; pick: () => void };
};

const Composer = ({ value, onChange, onSend, busy, mic, check }: ComposerProps) => {
	const theme = useTheme();
	const blocked = busy || !value.trim();
	return (
		<View style={styles.row}>
			<Glass floating interactive style={styles.field}>
				<TextInput
					accessibilityLabel="Message your coach"
					placeholder="Ask your coach"
					placeholderTextColor={theme.muted}
					value={value}
					onChangeText={onChange}
					multiline
					rows={1}
					style={[styles.input, { color: theme.ink }]}
				/>
			</Glass>
			{check ? (
				<IconButton
					icon="camera"
					label={
						check.busy ? 'The coach is looking at your form' : 'Check my running form from a video or photos'
					}
					look="glass"
					disabled={check.busy}
					onPress={check.pick}
				/>
			) : null}
			{mic ? (
				<IconButton
					icon="mic"
					label={mic.listening ? 'Stop dictating' : 'Dictate a message'}
					look={mic.listening ? 'filled' : 'glass'}
					onPress={mic.toggle}
				/>
			) : null}
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Send message"
				aria-disabled={blocked}
				disabled={blocked}
				onPress={onSend}
				style={({ pressed }) => [
					styles.send,
					{ backgroundColor: theme.accent },
					pressed && feedback.pressed,
					blocked && feedback.disabled,
				]}
			>
				<Icon name="send" color={theme.onAccent} />
			</Pressable>
		</View>
	);
};

export default Composer;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
	field: { flex: 1, borderRadius: radius.card },
	input: {
		minHeight: size.send,
		maxHeight: size.send * 3,
		paddingHorizontal: space.lg,
		paddingVertical: space.md,
		fontFamily: family.regular,
		fontSize: font.body,
	},
	send: {
		width: size.send,
		height: size.send,
		borderRadius: radius.round,
		alignItems: 'center',
		justifyContent: 'center',
	},
});
