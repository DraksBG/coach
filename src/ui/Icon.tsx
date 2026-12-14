import Svg, { Path } from 'react-native-svg';
import { icons, type IconName } from '@/ui/icons';
import { size as sizes, useTheme } from '@/ui/theme';

type IconProps = {
	name: IconName;
	color?: string;
	size?: number;
};

const Icon = ({ name, color, size = sizes.icon }: IconProps) => {
	const theme = useTheme();
	return (
		<Svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke={color ?? theme.ink}
			strokeWidth={sizes.iconStroke}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			<Path d={icons[name]} />
		</Svg>
	);
};

export default Icon;
