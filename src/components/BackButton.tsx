import Feather from '@expo/vector-icons/Feather';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { colors, minTouch, outlines } from '@/theme';

// `fallback` is used when the screen was opened without history.
export function BackButton({ fallback }: { fallback: Href }) {
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
      accessibilityRole="button"
      accessibilityLabel="Назад"
      style={styles.back}>
      <Feather name="arrow-left" size={22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: {
    width: minTouch,
    height: minTouch,
    borderRadius: 14,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...outlines.small,
  },
});
