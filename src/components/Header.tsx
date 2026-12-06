import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, outlines, spacing } from '@/theme';

export function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <View style={styles.brand} accessible={false}>
        <Text style={styles.brandText}>Q</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.sm },
  text: { flex: 1, gap: 6 },
  title: {
    fontFamily: fonts.heading,
    fontSize: 33,
    lineHeight: 38,
    letterSpacing: -1.5,
    color: colors.text,
  },
  subtitle: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted },
  brand: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    ...outlines.medium,
  },
  brandText: { fontFamily: fonts.heading, fontSize: 20, color: colors.dark },
});
