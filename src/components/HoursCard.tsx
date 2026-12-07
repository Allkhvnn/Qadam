import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';

import { activityHours, formatHours } from '@/lib/activityForm';
import { activityIcons, activityLabels } from '@/lib/format';
import { activityColors, colors, fonts, outlines, radius, spacing } from '@/theme';
import type { Activity, ActivityCategory } from '@/types';

const CHART_HEIGHT = 64;
const MAX_BARS = 6;

// Total hours and bars for the biggest categories, computed from the journal.
export function HoursCard({ activities }: { activities: Activity[] }) {
  const total = activities.reduce((sum, a) => sum + activityHours(a), 0);
  const bars = (Object.keys(activityLabels) as ActivityCategory[])
    .map((category) => ({
      category,
      hours: activities
        .filter((a) => (a.category ?? 'other') === category)
        .reduce((sum, a) => sum + activityHours(a), 0),
    }))
    .filter((b) => b.hours > 0)
    .sort((a, b) => b.hours - a.hours)
    .slice(0, MAX_BARS);

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>ВСЕГО ЧАСОВ</Text>
      <Text style={styles.total}>{formatHours(total)}</Text>
      {bars.length ? (
        <View style={styles.chart}>
          {bars.map(({ category, hours }) => (
            <View
              key={category}
              style={styles.column}
              accessible
              accessibilityLabel={`${activityLabels[category]}: ${formatHours(hours)}`}>
              <Text style={styles.hours}>{formatHours(hours)}</Text>
              <View
                style={[
                  styles.bar,
                  { height: Math.max(8, (hours / bars[0].hours) * CHART_HEIGHT), backgroundColor: activityColors[category] },
                ]}
              />
              <Feather name={activityIcons[category]} size={15} color={colors.textMuted} />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.card,
    ...outlines.large,
  },
  eyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 1, color: colors.textMuted },
  total: { fontFamily: fonts.heading, fontSize: 40, letterSpacing: -1, color: colors.text },
  chart: { flexDirection: 'row', alignItems: 'flex-end', marginTop: spacing.sm },
  column: { flex: 1, alignItems: 'center', gap: 6 },
  hours: { fontFamily: fonts.bodySemiBold, fontSize: 11, color: colors.text },
  bar: {
    width: 22,
    borderWidth: 1,
    borderColor: colors.dark,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
});
