import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { size, useTheme } from '@/ui/theme';

type RingProps = {
	progress: number;
	color: string;
	children: ReactNode;
};

const HALF = size.ring / 2;
const RADIUS = (size.ring - size.ringStroke) / 2;
const AROUND = 2 * Math.PI * RADIUS;

const Ring = ({ progress, color, children }: RingProps) => {
	const theme = useTheme();
	const share = Math.min(1, Math.max(0, progress));
	return (
		<View style={styles.ring}>
			<Svg width={size.ring} height={size.ring} style={StyleSheet.absoluteFill} aria-hidden>
				<Circle
					cx={HALF}
					cy={HALF}
					r={RADIUS}
					stroke={theme.raised}
					strokeWidth={size.ringStroke}
					fill="none"
				/>
				<Circle
					cx={HALF}
					cy={HALF}
					r={RADIUS}
					stroke={color}
					strokeWidth={size.ringStroke}
					strokeLinecap="round"
					strokeDasharray={`${AROUND * share} ${AROUND}`}
					transform={`rotate(-90 ${HALF} ${HALF})`}
					fill="none"
				/>
			</Svg>
			{children}
		</View>
	);
};

export default Ring;

const styles = StyleSheet.create({
	ring: { width: size.ring, height: size.ring, alignItems: 'center', justifyContent: 'center' },
});
