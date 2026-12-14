import { Children, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space, useTheme } from '@/ui/theme';

type RowsProps = {
	children: ReactNode;
};

const Rows = ({ children }: RowsProps) => {
	const theme = useTheme();
	const rows = Children.toArray(children);
	if (!rows.length) {
		return null;
	}
	return (
		<View>
			{rows.map((row, index) => (
				<View
					key={isValidElement(row) ? (row.key ?? index) : index}
					style={index > 0 ? [styles.split, { borderTopColor: theme.line }] : undefined}
				>
					{row}
				</View>
			))}
		</View>
	);
};

export default Rows;

const styles = StyleSheet.create({
	split: {
		marginTop: space.sm,
		paddingTop: space.sm,
		borderTopWidth: StyleSheet.hairlineWidth,
	},
});
