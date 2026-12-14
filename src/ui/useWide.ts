import { useWindowDimensions } from 'react-native';
import { size } from '@/ui/theme';

export const useWide = () => useWindowDimensions().width >= size.wide;
