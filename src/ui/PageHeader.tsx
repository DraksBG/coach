import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useScreenTitle } from '@/ui/chrome';
import IconButton from '@/ui/IconButton';
import Text from '@/ui/Text';
import { space } from '@/ui/theme';

type PageHeaderProps = {
	title: string;
	note?: string;
	back?: boolean;
	action?: ReactNode;
};

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

const PageHeader = ({ title, note, back = false, action }: PageHeaderProps) => {
	const measure = useScreenTitle(title);
	return (
		<View onLayout={measure} style={styles.header}>
			{back ? <IconButton icon="back" label="Back" look="glass" onPress={goBack} /> : null}
			<View style={styles.text}>
				<Text variant="title">{title}</Text>
				{note ? (
					<Text variant="small" tone="muted">
						{note}
					</Text>
				) : null}
			</View>
			{action}
		</View>
	);
};

export default PageHeader;

const styles = StyleSheet.create({
	header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
	text: { flex: 1, minWidth: 0, gap: space.xs },
});
