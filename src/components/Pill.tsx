import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, minTouch, outlines, spacing } from '@/theme';

import type { IconName } from './IconTile';

type Props = { label: string; icon?: IconName; color?: string; active?: boolean; onPress?: () => void };

// Outlined label. Becomes a selectable chip when onPress is given.
export function Pill({ label, icon, color = colors.primary, active, onPress }: Props) {
  const content = (
    <>
      {icon ? <Feather name={icon} size={16} color={active ? colors.white : color} /> : null}
      <Text numberOfLines={1} style={[styles.label, active && { color: colors.white }]}>{label}</Text>
    </>
  );
  if (!onPress) return <View style={[styles.pill, styles.static]}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[styles.pill, styles.chip, active && styles.active]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.card },
  static: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.dark,
  },
  chip: { minHeight: minTouch, paddingHorizontal: spacing.md, borderRadius: 15, ...outlines.small },
  active: {
    backgroundColor: colors.dark,
    boxShadow: 'none',
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  label: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
});
