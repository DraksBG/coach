import { splitSummary } from '@core/coach/summary';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Proposal } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type ProposalCardProps = {
	proposal: Proposal;
	busy: boolean;
	onAnswer: (accept: boolean) => void;
};

const ProposalCard = ({ proposal, busy, onAnswer }: ProposalCardProps) => {
	const [open, setOpen] = useState(false);
	const { title, steps } = splitSummary(proposal.summary);
	return (
		<Card>
			<View style={styles.text}>
				<Text variant="small" tone="muted">
					The coach proposes
				</Text>
				<Text variant="strong">{title}</Text>
				<Text tone="muted">{proposal.reason}</Text>
				{open ? steps.map((step) => <Text key={step}>{step}</Text>) : null}
			</View>
			<View style={styles.actions}>
				<View style={styles.action}>
					<Button variant="primary" label="Accept" disabled={busy} onPress={() => onAnswer(true)} />
				</View>
				<View style={styles.action}>
					<Button label="Decline" disabled={busy} onPress={() => onAnswer(false)} />
				</View>
				{steps.length ? (
					<Button variant="quiet" label={open ? 'Hide details' : 'Details'} onPress={() => setOpen(!open)} />
				) : null}
			</View>
		</Card>
	);
};

export default ProposalCard;

const styles = StyleSheet.create({
	text: { gap: space.xs },
	actions: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
	action: { flex: 1 },
});
