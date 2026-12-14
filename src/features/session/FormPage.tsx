import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Screen from '@/ui/Screen';
import Text from '@/ui/Text';
import { size, space } from '@/ui/theme';

type FormPageProps = {
	title: string;
	text: string;
	children: ReactNode;
};

const FormPage = ({ title, text, children }: FormPageProps) => (
	<Screen top>
		<View style={styles.column}>
			<View style={styles.intro}>
				<Text variant="title">{title}</Text>
				<Text tone="muted">{text}</Text>
			</View>
			{children}
		</View>
	</Screen>
);

export default FormPage;

const styles = StyleSheet.create({
	column: { width: '100%', maxWidth: size.dialog, alignSelf: 'center', gap: space.xl, paddingTop: space.xxl },
	intro: { gap: space.sm },
});
