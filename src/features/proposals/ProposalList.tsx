import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import ErrorNote from '@/ui/ErrorNote';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';
import ProposalCard from '@/features/proposals/ProposalCard';
import ProposalRow from '@/features/proposals/ProposalRow';
import { useAnswers } from '@/features/proposals/useDecide';
import { useProposals } from '@/features/proposals/useProposals';

type ProposalListProps = {
	compact?: boolean;
};

const SEVERAL = 2;
const COUNT_ROOM = 160;

const countOf = (count: number) => (count === 1 ? '1 proposal waits' : `${count} proposals wait`);

const ProposalList = ({ compact = false }: ProposalListProps) => {
	const proposals = useProposals().data ?? [];
	const answers = useAnswers();
	const [open, setOpen] = useState(false);
	if (!proposals.length && !answers.note) {
		return null;
	}
	const several = proposals.length >= SEVERAL;
	const folds = compact && several;
	const head = (
		<View style={styles.all}>
			<View style={styles.count}>
				<Text tone="muted">{countOf(proposals.length)} for your answer</Text>
			</View>
			<View style={styles.actions}>
				{folds ? (
					<Button variant="quiet" label={open ? 'Hide' : 'Review'} onPress={() => setOpen(!open)} />
				) : null}
				{several ? (
					<Button
						label="Accept all"
						disabled={answers.busy}
						onPress={() => answers.acceptAll(proposals.map((proposal) => proposal.id))}
					/>
				) : null}
			</View>
		</View>
	);
	const note = answers.note ? <ErrorNote text={answers.note} /> : null;
	const Item = compact ? ProposalRow : ProposalCard;
	const items = proposals.map((proposal) => (
		<Item
			key={proposal.id}
			proposal={proposal}
			busy={answers.busy}
			onAnswer={(accept) => answers.answer(proposal.id, accept)}
		/>
	));
	return compact ? (
		<Card>
			{proposals.length ? head : null}
			{note}
			{folds && !open ? null : <Rows>{items}</Rows>}
		</Card>
	) : (
		<>
			{several ? head : null}
			{note}
			{items}
		</>
	);
};

export default ProposalList;

const styles = StyleSheet.create({
	all: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
	count: { flexGrow: 1, flexBasis: COUNT_ROOM, minWidth: 0 },
	actions: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginLeft: 'auto' },
});
