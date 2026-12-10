import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/Card';
import { colors, fonts } from '@/theme';

// Fixed text written by people (same as in "Раскрой"), shown instead of any AI answer.
export function DangerCard({ text }: { text: string }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.text}>{text}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFF0F3' },
  text: { fontFamily: fonts.bodySemiBold, fontSize: 15, lineHeight: 22, color: colors.text },
});
