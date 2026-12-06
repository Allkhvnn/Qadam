import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, minTouch, radius, spacing } from '@/theme';

type Props = {
  label: string;
  color?: string; // accent color (dot / active background)
  background?: string; // inactive background
  active?: boolean;
  onPress?: () => void;
};

// Small rounded label. Pressable (filter chip) when onPress is given.
export function Pill({ label, color, background = colors.card, active, onPress }: Props) {
  const bg = active ? (color ?? colors.dark) : background;
  const fg = active ? colors.white : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={onPress ? { selected: !!active } : undefined}
      hitSlop={onPress ? 6 : undefined}
      style={[styles.pill, { backgroundColor: bg }, onPress && styles.touch]}>
      {color && !active ? <Text style={[styles.dot, { color }]}>●</Text> : null}
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  touch: { minHeight: minTouch - 8, paddingHorizontal: spacing.lg },
  dot: { fontSize: 10 },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13 },
});
