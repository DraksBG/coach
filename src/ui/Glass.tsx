import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { palettes } from '@/ui/palette';
import { duration, useScheme } from '@/ui/theme';
import { useReducedTransparency } from '@/ui/useAccessibility';

export type GlassProps = {
	children?: ReactNode;
	style?: StyleProp<ViewStyle>;
	tint?: string;
	interactive?: boolean;
	floating?: boolean;
	hidden?: boolean;
};

const LIQUID = isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

const FADE = { animate: true, animationDuration: duration.fade / 1000 } as const;

const Glass = ({ children, style, tint, interactive = false, hidden = false }: GlassProps) => {
	const scheme = useScheme();
	const solid = useReducedTransparency();
	const theme = palettes[scheme];
	if (LIQUID) {
		const behind = solid ? (tint ?? theme.surface) : theme.clear;
		return (
			<GlassView
				glassEffectStyle={{ style: hidden || solid ? 'none' : 'regular', ...FADE }}
				tintColor={tint}
				isInteractive={interactive}
				colorScheme={scheme}
				style={[styles.glass, { backgroundColor: hidden ? theme.clear : behind }, style]}
			>
				{children}
			</GlassView>
		);
	}
	const fill = tint ?? (solid ? theme.surface : theme.glassPlain);
	const look = hidden
		? { backgroundColor: theme.clear, borderColor: theme.clear }
		: { backgroundColor: fill, borderColor: theme.glassEdge };
	return <View style={[styles.glass, styles.edge, look, style]}>{children}</View>;
};

export default Glass;

const styles = StyleSheet.create({
	glass: { overflow: 'hidden', borderCurve: 'continuous' },
	edge: { borderWidth: StyleSheet.hairlineWidth },
});
