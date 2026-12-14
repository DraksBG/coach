import { router } from 'expo-router';
import { keys } from '@/data/keys';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import ErrorNote from '@/ui/ErrorNote';
import { clock } from '@/ui/format';
import PageHeader from '@/ui/PageHeader';
import Screen from '@/ui/Screen';
import Text from '@/ui/Text';
import { useDataMutation } from '@/features/session/useDataMutation';
import { useDataQuery } from '@/features/session/useDataQuery';
import { useSession } from '@/features/session/useSession';
import { useSync } from '@/features/session/useSync';
import AppearanceCard from '@/features/settings/AppearanceCard';
import GearCard from '@/features/settings/GearCard';
import NotesCard from '@/features/settings/NotesCard';
import PreferencesCard from '@/features/settings/PreferencesCard';
import TimeOffCard from '@/features/settings/TimeOffCard';

const SettingsScreen = () => {
	const session = useSession();
	const last = useDataQuery(keys.lastSync, (data) => data.sync.last());
	const sync = useSync();
	const signOut = useDataMutation((data) => data.auth.signOut(), [keys.session]);
	const settings = useDataQuery(keys.settings, (data) => data.settings.get());
	const timeOff = useDataQuery(keys.timeOff, (data) => data.timeOff.all());
	const error = sync.error ?? signOut.error;
	return (
		<Screen top>
			<PageHeader back title="Settings" />
			<Card>
				<Text variant="heading">Garmin</Text>
				<Text tone="muted">
					{last.data
						? `Last synced at ${clock(new Date(last.data.finishedAt))}. It also syncs by itself every half hour and when you open the app.`
						: 'Waiting for the first sync.'}
				</Text>
				<Button
					label={sync.busy ? 'Syncing' : 'Sync now'}
					variant="primary"
					disabled={sync.busy}
					onPress={sync.run}
				/>
			</Card>
			{settings.data ? <PreferencesCard saved={settings.data} /> : null}
			<TimeOffCard periods={timeOff.data ?? []} />
			<GearCard />
			<NotesCard />
			<Card>
				<Text variant="heading">Training</Text>
				<Button label="Strength log" onPress={() => router.navigate('/strength')} />
				<Button label="Goals" onPress={() => router.navigate('/goals')} />
			</Card>
			<AppearanceCard />
			<Card>
				<Text variant="heading">Account</Text>
				<Text tone="muted">{session.data?.email ?? ''}</Text>
				<Button
					label="Sign out"
					variant="danger"
					disabled={signOut.isPending}
					onPress={() => signOut.mutate(undefined)}
				/>
			</Card>
			{error ? <ErrorNote text={error.message} /> : null}
		</Screen>
	);
};

export default SettingsScreen;
