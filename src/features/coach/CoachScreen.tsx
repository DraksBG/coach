import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ambient from '@/ui/Ambient';
import { useChromeInset, useSharedField } from '@/ui/chrome';
import Loaded from '@/ui/Loaded';
import Text from '@/ui/Text';
import { space, useTheme } from '@/ui/theme';
import ChatDock from '@/features/coach/ChatDock';
import ChatNotes from '@/features/coach/ChatNotes';
import { column } from '@/features/coach/column';
import Composer from '@/features/coach/Composer';
import Thread from '@/features/coach/Thread';
import { useAskParam } from '@/features/coach/useAskParam';
import { useCoachChat } from '@/features/coach/useCoachChat';
import { useCoachMessages } from '@/features/coach/useCoachMessages';
import { useDictation } from '@/features/coach/useDictation';
import { useFormCheck } from '@/features/coach/useFormCheck';

const CoachScreen = () => {
	const theme = useTheme();
	const insets = useSafeAreaInsets();
	const lift = Math.max(useChromeInset(), insets.bottom) + space.sm;
	const [dock, setDock] = useState(0);
	const shared = useSharedField('accent');
	const messages = useCoachMessages();
	const chat = useCoachChat();
	useAskParam(chat.ask);
	const dictation = useDictation(chat.setDraft);
	const check = useFormCheck();
	return (
		<SafeAreaView edges={['left', 'right']} style={[styles.fill, !shared && { backgroundColor: theme.bg }]}>
			{shared ? null : <Ambient tone="accent" />}
			<KeyboardAvoidingView
				style={styles.fill}
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				keyboardVerticalOffset={space.sm - lift}
			>
				<View style={[styles.page, { paddingTop: insets.top + space.lg }]}>
					<View style={column}>
						<Text variant="title">Coach</Text>
					</View>
					<View style={styles.fill}>
						<Loaded query={messages}>
							{(list) => (
								<Thread
									messages={list}
									pending={chat.pending}
									onAsk={chat.ask}
									inset={dock + lift + space.lg}
								/>
							)}
						</Loaded>
						<ChatDock bottom={lift} onHeight={setDock}>
							<ChatNotes
								error={chat.error?.message}
								problem={check?.problem ?? undefined}
								looking={check?.busy ?? false}
							/>
							<Composer
								value={chat.draft}
								onChange={chat.setDraft}
								onSend={() => chat.ask(chat.draft)}
								busy={chat.pending !== null}
								mic={dictation.available ? dictation : undefined}
								check={check ?? undefined}
							/>
						</ChatDock>
					</View>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default CoachScreen;

const styles = StyleSheet.create({
	fill: { flex: 1 },
	page: { flex: 1, gap: space.sm },
});
