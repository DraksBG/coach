import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { space, useTheme } from '@/ui/theme';

const Loading = () => {
	const theme = useTheme();
	return (
		<View style={styles.loading}>
			<ActivityIndicator accessibilityLabel="Loading" color={theme.accent} />
		</View>
	);
};

export default Loading;

const styles = StyleSheet.create({
	loading: { padding: space.xl, alignItems: 'center' },
});
