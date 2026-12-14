import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { clock, longDay } from '@/ui/format';
import IconButton from '@/ui/IconButton';
import PageHeader from '@/ui/PageHeader';
import { space } from '@/ui/theme';
import { useSync } from '@/features/session/useSync';

type TodayHeaderProps = {
	day: string;
	syncedAt: string | null;
};

const noteOf = (syncedAt: string | null, busy: boolean, failed: boolean) => {
	if (busy) {
		return 'Syncing with Garmin';
	}
	const last = syncedAt
		? `Garmin synced at ${clock(new Date(syncedAt))}`
		: 'Waiting for the first Garmin sync';
	return failed ? `Garmin did not answer. ${last}` : last;
};

const TodayHeader = ({ day, syncedAt }: TodayHeaderProps) => {
	const sync = useSync();
	return (
		<PageHeader
			title="Today"
			note={`${longDay(day)}. ${noteOf(syncedAt, sync.busy, sync.error !== null)}`}
			action={
				<View style={styles.actions}>
					<IconButton
						icon="sync"
						label="Sync with Garmin now"
						look="glass"
						disabled={sync.busy}
						onPress={sync.run}
					/>
					<IconButton
						icon="settings"
						label="Settings"
						look="glass"
						onPress={() => router.navigate('/settings')}
					/>
				</View>
			}
		/>
	);
};

export default TodayHeader;

const styles = StyleSheet.create({
	actions: { flexDirection: 'row', gap: space.sm },
});
