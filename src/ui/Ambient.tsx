import { useId } from 'react';
import { Animated, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { glowOf } from '@/ui/glow';
import { useScheme, useTheme, type ColorName } from '@/ui/theme';
import { useFade } from '@/ui/useFade';

type AmbientProps = {
	tone: ColorName | null;
};

const Ambient = ({ tone }: AmbientProps) => {
	const theme = useTheme();
	const scheme = useScheme();
	const id = useId();
	const { height } = useWindowDimensions();
	const opacity = useFade(tone !== null);
	if (!tone) {
		return null;
	}
	return (
		<Animated.View style={[styles.field, { height, opacity }]}>
			<Svg width="100%" height="100%" aria-hidden>
				<Defs>
					<RadialGradient id={id} cx="50%" cy="0%" r="85%">
						<Stop offset="0" stopColor={glowOf(scheme, tone)} />
						<Stop offset="1" stopColor={theme.bg} />
					</RadialGradient>
				</Defs>
				<Rect width="100%" height="100%" fill={`url(#${id})`} />
			</Svg>
		</Animated.View>
	);
};

export default Ambient;

const styles = StyleSheet.create({
	field: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
});
