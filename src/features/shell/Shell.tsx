import { useAutoSync } from '@/features/session/useAutoSync';
import { Slot } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Ambient from '@/ui/Ambient';
import { ChromeInset, SharedField } from '@/ui/chrome';
import { useTheme, type ColorName } from '@/ui/theme';
import { useWide } from '@/ui/useWide';
import Sidebar from '@/features/shell/Sidebar';
import TabBar from '@/features/shell/TabBar';

const Shell = () => {
	const theme = useTheme();
	useAutoSync();
	const wide = useWide();
	const [dock, setDock] = useState(0);
	const [tone, setTone] = useState<ColorName | null>(null);
	return (
		<View style={[styles.frame, { backgroundColor: theme.bg }]}>
			{wide ? <Ambient tone={tone} /> : null}
			{wide ? <Sidebar /> : null}
			<View style={styles.main}>
				<SharedField value={wide ? setTone : null}>
					<ChromeInset value={wide ? 0 : dock}>
						<Slot />
					</ChromeInset>
				</SharedField>
				{wide ? null : <TabBar onHeight={setDock} />}
			</View>
		</View>
	);
};

export default Shell;

const styles = StyleSheet.create({
	frame: { flex: 1, flexDirection: 'row' },
	main: { flex: 1 },
});
