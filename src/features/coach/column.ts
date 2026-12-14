import { StyleSheet } from 'react-native';
import { size, space } from '@/ui/theme';

export const { column } = StyleSheet.create({
	column: { width: '100%', maxWidth: size.chat, alignSelf: 'center', paddingHorizontal: space.lg },
});
