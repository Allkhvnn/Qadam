import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing } from '@/theme';

type Props = { eyebrow?: string; title: string; children?: ReactNode };

// `children` is shown on the right side.
export function SectionHeading({ eyebrow, title, children }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1, gap: 2 },
  eyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 1.4, color: colors.primary },
  title: { fontFamily: fonts.heading, fontSize: 23, letterSpacing: -0.8, color: colors.text },
});
