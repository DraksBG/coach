import { splitReply } from '@core/coach/reply';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import ErrorNote from '@/ui/ErrorNote';
import { stamp } from '@/ui/format';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import { useCoachChat } from '@/features/coach/useCoachChat';
import { useCoachMessages } from '@/features/coach/useCoachMessages';

type CoachCardProps = {
	day: string;
};

const FORM_ASK = 'How is my form today, and what does it mean for my training?';
const SHORT_LINES = 6;
const LONG = 140;

const CoachCard = ({ day }: CoachCardProps) => {
	const [open, setOpen] = useState(false);
	const chat = useCoachChat();
	const latest = (useCoachMessages().data ?? []).filter((message) => message.role === 'assistant').at(-1);
	const words = latest ? splitReply(latest.content).text : '';
	return (
		<Card>
			<View style={styles.head}>
				<Text variant="heading">Coach</Text>
				<Text variant="small" tone="muted">
					{latest ? stamp(new Date(latest.createdAt), day) : ''}
				</Text>
			</View>
			{chat.pending ? <Text tone="muted">The coach is reading your data</Text> : null}
			{!chat.pending && latest ? <Text lines={open ? undefined : SHORT_LINES}>{words}</Text> : null}
			{!chat.pending && words.length > LONG ? (
				<View style={styles.more}>
					<Button variant="quiet" label={open ? 'Show less' : 'Read it all'} onPress={() => setOpen(!open)} />
				</View>
			) : null}
			{!chat.pending && !latest ? (
				<Text tone="muted">
					Nothing from the coach yet. The morning check arrives once your watch has synced the night.
				</Text>
			) : null}
			{chat.error ? <ErrorNote text={chat.error.message} /> : null}
			<View style={styles.actions}>
				<View style={styles.main}>
					<Button
						variant="primary"
						label="How is my form?"
						disabled={chat.pending !== null}
						onPress={() => chat.ask(FORM_ASK)}
					/>
				</View>
				<Button variant="quiet" label="Open chat" onPress={() => router.navigate('/coach')} />
			</View>
		</Card>
	);
};

export default CoachCard;

const styles = StyleSheet.create({
	head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
	actions: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
	main: { flex: 1 },
	more: { alignSelf: 'flex-start' },
});
