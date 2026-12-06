import { StyleSheet, Text, View } from 'react-native';

import { scoreTone } from '@/lib/criteria';
import { fonts, colors } from '@/theme';

import { Gauge } from './Ring';

export function ScoreGauge({ total }: { total: number }) {
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Оценка ${total} из 10`}>
      <Gauge size={220} stroke={22} progress={total / 10} color={scoreTone(total).color} track="#12141C18">
        <Text style={styles.total}>
          {total}
          <Text style={styles.max}>/10</Text>
        </Text>
      </Gauge>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
  total: { fontFamily: fonts.heading, fontSize: 46, lineHeight: 56, color: colors.text },
  max: { fontSize: 17, color: colors.textMuted },
});
