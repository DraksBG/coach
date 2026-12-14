import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ambient from '@/ui/Ambient';
import { ScreenTitle, useChromeInset, useSharedField } from '@/ui/chrome';
import CompactTitle from '@/ui/CompactTitle';
import { glowOf } from '@/ui/glow';
import Scrim from '@/ui/Scrim';
import { compactShown, titleEdge, type LargeTitle } from '@/ui/scrollEdge';
import { size, space, useScheme, useTheme, type ColorName } from '@/ui/theme';
import { useReducedMotion } from '@/ui/useAccessibility';
import { useKeyboardOpen } from '@/ui/useKeyboardOpen';
import { useScrollEdge } from '@/ui/useScrollEdge';
import { useWide } from '@/ui/useWide';

type ScreenProps = {
	children: ReactNode;
	top?: boolean;
	glow?: ColorName | null;
};

const FRAME = {
	phone: { side: space.lg, top: space.lg, bottom: space.xl },
	wide: { side: space.xxl, top: space.xl, bottom: space.xxl + space.sm },
} as const;

const COMPACT = size.touch + space.sm;

const Screen = ({ children, top = false, glow = 'accent' }: ScreenProps) => {
	const theme = useTheme();
	const scheme = useScheme();
	const wide = useWide();
	const frame = FRAME[wide ? 'wide' : 'phone'];
	const insets = useSafeAreaInsets();
	const above = top ? insets.top : 0;
	const chrome = useChromeInset();
	const below = useKeyboardOpen() ? 0 : chrome;
	const shared = useSharedField(glow);
	const [title, setTitle] = useState<LargeTitle>({ text: '', bottom: 0 });
	const edge = useScrollEdge(frame.top, titleEdge(frame.top, title));
	const still = useReducedMotion();
	const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
	const padding = Platform.select({
		web: { flexGrow: 1, scrollPaddingTop: above + COMPACT, scrollPaddingBottom: below },
	});
	return (
		<SafeAreaView edges={['left', 'right']} style={[styles.fill, !shared && { backgroundColor: theme.bg }]}>
			{shared ? null : <Ambient tone={glow} />}
			<ScreenTitle value={setTitle}>
				<ScrollView
					ref={scroll}
					onScroll={edge.onScroll}
					scrollEventThrottle={16}
					scrollIndicatorInsets={{ top: above, bottom: below }}
					style={padding}
					contentContainerStyle={{
						paddingHorizontal: frame.side,
						paddingTop: above + frame.top,
						paddingBottom: below + frame.bottom,
					}}
					keyboardShouldPersistTaps="handled"
					automaticallyAdjustKeyboardInsets
				>
					<View style={styles.page}>{children}</View>
				</ScrollView>
			</ScreenTitle>
			<Scrim
				shown={compactShown(title, edge.scrim)}
				color={glow ? glowOf(scheme, glow) : theme.bg}
				top={above}
				soft={wide}
			/>
			<CompactTitle
				title={title.text}
				shown={compactShown(title, edge.title)}
				top={above}
				onTop={() => scroll.current?.scrollTo({ y: 0, animated: !still })}
			/>
		</SafeAreaView>
	);
};

export default Screen;

const styles = StyleSheet.create({
	fill: { flex: 1 },
	page: { width: '100%', maxWidth: size.page, alignSelf: 'center', gap: space.lg },
});
