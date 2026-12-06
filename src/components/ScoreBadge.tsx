import { StyleSheet, Text } from 'react-native';

import { scoreTone } from '@/lib/criteria';
import { colors, fonts } from '@/theme';

export function ScoreBadge({ total }: { total: number }) {
  return (
    <Text
      accessibilityLabel={`Оценка ${total} из 10`}
      style={[styles.badge, { backgroundColor: scoreTone(total).soft }]}>
      {total}/10
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    fontFamily: fonts.heading,
    fontSize: 14,
    color: colors.text,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.dark,
    overflow: 'hidden',
  },
});
