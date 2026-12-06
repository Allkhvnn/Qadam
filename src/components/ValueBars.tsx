import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

type Props = { value: number; color?: string; track?: string };

// "Value for universities": 5 bars of growing height, `value` of them filled.
export function ValueBars({ value, color = colors.primary, track = colors.border }: Props) {
  return (
    <View style={styles.bars} accessible accessibilityLabel={`Ценность для вузов: ${value} из 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View
          key={i}
          style={[styles.bar, { height: 7 + i * 3, backgroundColor: i <= value ? color : track }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  bar: { width: 6, borderRadius: 3 },
});
