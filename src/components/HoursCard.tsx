import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';

import { activityHours, formatHours } from '@/lib/activityForm';
import { categoryIcons, categoryLabels } from '@/lib/format';
import { categoryColors, colors, fonts, outlines, radius, spacing } from '@/theme';
import type { Activity, EventCategory } from '@/types';

const CHART_HEIGHT = 64;

// Total hours and a bar per category, computed from the journal.
export function HoursCard({ activities }: { activities: Activity[] }) {
  const total = activities.reduce((sum, a) => sum + activityHours(a), 0);
  const bars = (Object.keys(categoryLabels) as EventCategory[]).map((category) => ({
    category,
    hours: activities
      .filter((a) => a.category === category)
      .reduce((sum, a) => sum + activityHours(a), 0),
  }));
  const max = Math.max(...bars.map((b) => b.hours));

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>ВСЕГО ЧАСОВ</Text>
      <Text style={styles.total}>{formatHours(total)}</Text>
      {max > 0 ? (
        <View style={styles.chart}>
          {bars.map(({ category, hours }) => (
            <View
              key={category}
              style={styles.column}
              accessible
              accessibilityLabel={`${categoryLabels[category]}: ${formatHours(hours)}`}>
              {hours > 0 ? <Text style={styles.hours}>{formatHours(hours)}</Text> : null}
              <View
                style={[
                  styles.bar,
                  hours > 0
                    ? { height: Math.max(8, (hours / max) * CHART_HEIGHT), backgroundColor: categoryColors[category] }
                    : styles.emptyBar,
                ]}
              />
              <Feather name={categoryIcons[category]} size={15} color={colors.textMuted} />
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
  emptyBar: { height: 4, borderWidth: 0, backgroundColor: colors.border },
});
