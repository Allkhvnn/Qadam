import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, tabBarSpace } from '@/theme';

type Props = { children: ReactNode; background?: string };

// Scrollable tab screen with safe area and room for the floating tab bar.
export function Screen({ children, background = colors.background }: Props) {
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.xl, paddingBottom: tabBarSpace, gap: spacing.lg },
});
