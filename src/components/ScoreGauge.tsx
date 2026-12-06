import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

const RADIUS = 110;
const SEGMENT = { width: 28, height: 20 };
const WIDTH = RADIUS * 2 + SEGMENT.width;
const HEIGHT = RADIUS + SEGMENT.height;

// Half circle of 10 segments, one per point. Built from plain Views, no SVG library needed.
export function ScoreGauge({ total }: { total: number }) {
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Оценка ${total} из 10`}>
      {Array.from({ length: 10 }, (_, i) => {
        const degrees = 180 - (i + 0.5) * 18;
        const angle = (degrees * Math.PI) / 180;
        return (
          <View
            key={i}
            style={[
              styles.segment,
              {
                left: WIDTH / 2 + RADIUS * Math.cos(angle) - SEGMENT.width / 2,
                top: HEIGHT - SEGMENT.height / 2 - RADIUS * Math.sin(angle) - SEGMENT.height / 2,
                backgroundColor: i < total ? colors.primary : colors.border,
                transform: [{ rotate: `${90 - degrees}deg` }],
              },
            ]}
          />
        );
      })}
      <Text style={styles.total}>
        {total}
        <Text style={styles.max}> / 10</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: WIDTH, height: HEIGHT, alignSelf: 'center', justifyContent: 'flex-end' },
  segment: { position: 'absolute', ...SEGMENT, borderRadius: 6 },
  total: { fontFamily: fonts.heading, fontSize: 48, color: colors.text, textAlign: 'center' },
  max: { fontSize: 20, color: colors.textMuted },
});
