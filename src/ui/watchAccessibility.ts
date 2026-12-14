import { AccessibilityInfo } from 'react-native';
import { reducedMotion, reducedTransparency } from '@/ui/useAccessibility';

export const watchAccessibility = () => {
	AccessibilityInfo.isReduceMotionEnabled().then(reducedMotion.set);
	AccessibilityInfo.isReduceTransparencyEnabled().then(reducedTransparency.set);
	AccessibilityInfo.addEventListener('reduceMotionChanged', reducedMotion.set);
	AccessibilityInfo.addEventListener('reduceTransparencyChanged', reducedTransparency.set);
};
