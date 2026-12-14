import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, space, useTheme } from '@/ui/theme';

type CardProps = {
	children: ReactNode;
};

const Card = ({ children }: CardProps) => {
	const theme = useTheme();
	return <View style={[styles.card, { backgroundColor: theme.surface }]}>{children}</View>;
};

export default Card;

const styles = StyleSheet.create({
	card: {
		borderRadius: radius.card,
		borderCurve: 'continuous',
		padding: space.xl - space.xs,
		gap: space.lg,
	},
});
