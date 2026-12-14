import { View } from 'react-native';
import type { GlassProps } from '@/ui/Glass';
import type { Palette } from '@/ui/palette';
import { duration, useTheme } from '@/ui/theme';
import { useReducedTransparency } from '@/ui/useAccessibility';

const BLUR = 'blur(24px) saturate(180%)';

const CLEAR = 'blur(0px) saturate(100%)';

const shadow = (edge: string, shade: string) => `inset 0 0 0 1px ${edge}, 0 8px 24px ${shade}`;

const frosted = (theme: Palette, solid: boolean, fill: string, hidden: boolean) => ({
	backgroundColor: hidden ? theme.clear : solid ? theme.surface : fill,
	backdropFilter: solid ? 'none' : hidden ? CLEAR : BLUR,
	boxShadow: hidden ? shadow(theme.clear, theme.clear) : shadow(theme.glassEdge, theme.glassShade),
	transitionProperty: 'background-color, backdrop-filter, box-shadow',
	transitionDuration: `${duration.fade}ms`,
});

const Glass = ({ children, style, tint, floating = false, hidden = false }: GlassProps) => {
	const theme = useTheme();
	const fill = tint ?? (floating ? theme.glassBar : theme.glass);
	const look = frosted(theme, useReducedTransparency() && !tint, fill, hidden);
	return <View style={[look, style]}>{children}</View>;
};

export default Glass;
