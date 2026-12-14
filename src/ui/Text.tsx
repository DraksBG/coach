import type { ReactNode } from 'react';
import { Text as NativeText, StyleSheet } from 'react-native';
import { family, font, useTheme, weight, type ColorName } from '@/ui/theme';

type TextVariant =
	'hero' | 'display' | 'title' | 'heading' | 'body' | 'strong' | 'number' | 'small' | 'tiny' | 'tab';

type TextProps = {
	children: ReactNode;
	variant?: TextVariant;
	tone?: ColorName;
	lines?: number;
	fit?: boolean;
};

const Text = ({ children, variant = 'body', tone, lines, fit = false }: TextProps) => {
	const theme = useTheme();
	const color = theme[tone ?? 'ink'];
	return (
		<NativeText
			accessibilityRole={variant === 'heading' || variant === 'title' ? 'header' : undefined}
			numberOfLines={fit ? 1 : lines}
			adjustsFontSizeToFit={fit}
			style={[styles[variant], { color }]}
		>
			{children}
		</NativeText>
	);
};

export default Text;

const styles = StyleSheet.create({
	hero: {
		fontFamily: family.number,
		fontWeight: weight.bold,
		fontSize: font.hero,
		lineHeight: font.hero * 1.1,
	},
	display: {
		fontFamily: family.number,
		fontWeight: weight.bold,
		fontSize: font.display,
		lineHeight: font.display * 1.12,
	},
	title: {
		fontFamily: family.regular,
		fontWeight: weight.bold,
		fontSize: font.title,
		lineHeight: font.title + 6,
		letterSpacing: 0.2,
	},
	heading: {
		fontFamily: family.regular,
		fontWeight: weight.semibold,
		fontSize: font.heading,
		lineHeight: font.heading + 6,
	},
	body: {
		fontFamily: family.regular,
		fontWeight: weight.regular,
		fontSize: font.body,
		lineHeight: font.body + 7,
	},
	strong: {
		fontFamily: family.regular,
		fontWeight: weight.semibold,
		fontSize: font.body,
		lineHeight: font.body + 7,
	},
	number: {
		fontFamily: family.number,
		fontWeight: weight.semibold,
		fontSize: font.number,
		lineHeight: font.number + 6,
	},
	small: {
		fontFamily: family.regular,
		fontWeight: weight.regular,
		fontSize: font.small,
		lineHeight: font.small + 5,
	},
	tiny: {
		fontFamily: family.regular,
		fontWeight: weight.semibold,
		fontSize: font.tiny,
		lineHeight: font.tiny + 4,
	},
	tab: {
		fontFamily: family.regular,
		fontWeight: weight.semibold,
		fontSize: font.tab,
		lineHeight: font.tab + 4,
	},
});
