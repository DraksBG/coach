import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import { APPEARANCES, type Appearance } from '@/ui/scheme';
import Text from '@/ui/Text';
import { useAppearanceChoice } from '@/features/settings/useAppearanceChoice';

const LABELS: Record<Appearance, string> = { system: 'System', light: 'Light', dark: 'Dark' };

const OPTIONS = APPEARANCES.map((key) => ({ key, label: LABELS[key] }));

const AppearanceCard = () => {
	const appearance = useAppearanceChoice();
	return (
		<Card>
			<Text variant="heading">Appearance</Text>
			<Chips options={OPTIONS} value={appearance.value} onChange={appearance.choose} label="Appearance" />
		</Card>
	);
};

export default AppearanceCard;
