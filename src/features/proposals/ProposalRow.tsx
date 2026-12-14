import { splitSummary } from '@core/coach/summary';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Proposal } from '@/data/types';
import { feedback } from '@/ui/feedback';
import IconButton from '@/ui/IconButton';
import Text from '@/ui/Text';
import { size, space } from '@/ui/theme';

type ProposalRowProps = {
	proposal: Proposal;
	busy: boolean;
	onAnswer: (accept: boolean) => void;
};

const ProposalRow = ({ proposal, busy, onAnswer }: ProposalRowProps) => {
	const [open, setOpen] = useState(false);
	const { title, steps } = splitSummary(proposal.summary);
	return (
		<View style={styles.row}>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={title}
				aria-expanded={open}
				onPress={() => setOpen(!open)}
				style={({ pressed }) => [styles.text, pressed && feedback.pressed]}
			>
				<Text variant="strong">{title}</Text>
				{open ? <Text tone="muted">{proposal.reason}</Text> : null}
				{open ? steps.map((step) => <Text key={step}>{step}</Text>) : null}
			</Pressable>
			<IconButton
				icon="check"
				label={`Accept ${title}`}
				look="filled"
				disabled={busy}
				onPress={() => onAnswer(true)}
			/>
			<IconButton icon="close" label={`Decline ${title}`} disabled={busy} onPress={() => onAnswer(false)} />
		</View>
	);
};

export default ProposalRow;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
	text: { flex: 1, minWidth: 0, minHeight: size.touch, justifyContent: 'center', gap: space.xs },
});
