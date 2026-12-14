import { useId } from 'react';
import { Animated, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Mask, Rect, Stop } from 'react-native-svg';
import { space } from '@/ui/theme';
import { useFade } from '@/ui/useFade';
import { usePresence } from '@/ui/usePresence';

type ScrimProps = {
	shown: boolean;
	color: string;
	top: number;
	soft: boolean;
};

const EDGE = space.xxl * 2;

const Scrim = ({ shown, color, top, soft }: ScrimProps) => {
	const { mounted, visible } = usePresence(shown);
	const opacity = useFade(visible);
	const id = useId();
	if (!mounted) {
		return null;
	}
	return (
		<Animated.View testID="scroll-scrim" style={[styles.scrim, { height: top + space.xl, opacity }]}>
			<Svg width="100%" height="100%" aria-hidden>
				<Defs>
					<LinearGradient id={`${id}down`} x1="0" y1="0" x2="0" y2="1">
						<Stop offset="0" stopColor={color} stopOpacity={1} />
						<Stop offset="0.6" stopColor={color} stopOpacity={0.85} />
						<Stop offset="1" stopColor={color} stopOpacity={0} />
					</LinearGradient>
					<LinearGradient id={`${id}side`} x1="0" y1="0" x2={EDGE} y2="0" gradientUnits="userSpaceOnUse">
						<Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
						<Stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
					</LinearGradient>
					<Mask id={`${id}mask`}>
						<Rect width="100%" height="100%" fill={`url(#${id}side)`} />
					</Mask>
				</Defs>
				<Rect
					width="100%"
					height="100%"
					fill={`url(#${id}down)`}
					mask={soft ? `url(#${id}mask)` : undefined}
				/>
			</Svg>
		</Animated.View>
	);
};

export default Scrim;

const styles = StyleSheet.create({
	scrim: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
});
