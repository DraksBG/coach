import { useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, type LayoutChangeEvent } from 'react-native';
import type { CoachMessage } from '@/data/types';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import Bubble from '@/features/coach/Bubble';
import { column } from '@/features/coach/column';
import ProposalList from '@/features/proposals/ProposalList';
import Starters from '@/features/coach/Starters';

type ThreadProps = {
	messages: readonly CoachMessage[];
	pending: string | null;
	onAsk: (text: string) => void;
	inset: number;
};

const Thread = ({ messages, pending, onAsk, inset }: ThreadProps) => {
	const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
	const opened = useRef(messages.at(-1)?.id ?? null);
	const shown = useRef<number | null>(null);
	const latest = messages.at(-1)?.id ?? null;
	const toStart = (id: number) => (event: LayoutChangeEvent) => {
		if (id === opened.current || id === shown.current) {
			return;
		}
		shown.current = id;
		scroll.current?.scrollTo({ y: Math.max(0, event.nativeEvent.layout.y - space.lg), animated: false });
	};
	const follow = () => {
		if (!pending && latest !== null && shown.current === latest) {
			return;
		}
		scroll.current?.scrollToEnd({ animated: false });
	};
	return (
		<ScrollView
			ref={scroll}
			testID="thread"
			contentContainerStyle={[column, styles.thread, { paddingBottom: inset }]}
			keyboardShouldPersistTaps="handled"
			onContentSizeChange={follow}
		>
			{messages.length || pending ? null : <Starters onAsk={onAsk} />}
			{messages.map((message, index) => (
				<Bubble
					key={message.id}
					text={message.content}
					mine={message.role === 'user'}
					onAsk={!pending && index === messages.length - 1 ? onAsk : undefined}
					onLayout={message.role === 'assistant' ? toStart(message.id) : undefined}
				/>
			))}
			{pending ? null : <ProposalList compact />}
			{pending ? <Bubble text={pending} mine /> : null}
			{pending ? (
				<Text variant="small" tone="muted">
					The coach is reading your data
				</Text>
			) : null}
		</ScrollView>
	);
};

export default Thread;

const styles = StyleSheet.create({
	thread: { gap: space.lg, paddingTop: space.lg },
});
