import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, outlines, radius, spacing } from '@/theme';

import type { IconName } from './IconTile';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'accent' | 'secondary';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
};

const BACKGROUND = { primary: colors.dark, accent: colors.accent, secondary: colors.card };

export function Button({ title, onPress, variant = 'primary', icon, loading, disabled }: Props) {
  const color = variant === 'primary' ? colors.white : colors.dark;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: BACKGROUND[variant] },
        variant !== 'primary' && outlines.medium,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={19} color={color} /> : null}
          <Text style={[styles.title, { color }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.button,
  },
  // The button "sinks" into its shadow.
  pressed: { boxShadow: 'none', transform: [{ translateX: 3 }, { translateY: 3 }] },
  disabled: { opacity: 0.4 },
  title: { fontFamily: fonts.headingBold, fontSize: 15, textAlign: 'center', flexShrink: 1 },
});
