import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '@/ui/theme';
import { column } from '@/features/coach/column';

type ChatDockProps = {
	bottom: number;
	onHeight: (height: number) => void;
	children: ReactNode;
};

const ChatDock = ({ bottom, onHeight, children }: ChatDockProps) => (
	<View
		testID="float-composer"
		onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
		style={[styles.dock, { bottom }]}
	>
		<View style={[column, styles.stack]}>{children}</View>
	</View>
);

export default ChatDock;

const styles = StyleSheet.create({
	dock: { position: 'absolute', left: 0, right: 0, pointerEvents: 'box-none' },
	stack: { gap: space.sm, pointerEvents: 'box-none' },
});
