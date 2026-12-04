import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

// "Value for universities": 5 bars of growing height, `value` of them filled.
export function ValueBars({ value, showLabel = false }: { value: number; showLabel?: boolean }) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Ценность для вузов: ${value} из 5`}>
      <View style={styles.bars}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            style={[
              styles.bar,
              { height: 6 + i * 3, backgroundColor: i <= value ? colors.primary : colors.border },
            ]}
          />
        ))}
      </View>
      {showLabel ? <Text style={styles.label}>Ценность {value}/5</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 5, borderRadius: 2 },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
});
