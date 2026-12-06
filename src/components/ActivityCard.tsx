import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { activityHours, formatHours } from '@/lib/activityForm';
import { categoryLabels } from '@/lib/format';
import { categoryColors, colors, fonts, radius, spacing } from '@/theme';
import type { Activity } from '@/types';

import { Button } from './Button';
import { Card } from './Card';

export function ActivityCard({ activity }: { activity: Activity }) {
  const { category, total } = activity;
  const hours = activityHours(activity);
  const meta = [activity.role, hours > 0 ? formatHours(hours) : null].filter(Boolean).join(' · ');

  return (
    <Card>
      <View style={styles.top}>
        <View style={styles.info}>
          {category ? (
            <View style={styles.category}>
              <View style={[styles.dot, { backgroundColor: categoryColors[category] }]} />
              <Text style={styles.meta}>{categoryLabels[category]}</Text>
            </View>
          ) : null}
          <Text style={styles.title}>{activity.title}</Text>
          {meta ? <Text style={styles.meta}>{meta}</Text> : null}
          {activity.result ? <Text style={styles.result}>{activity.result}</Text> : null}
        </View>
        {total !== null ? (
          <View style={styles.score} accessible accessibilityLabel={`Оценка ${total} из 10`}>
            <Text style={styles.total}>{total}</Text>
            <Text style={styles.max}>из 10</Text>
          </View>
        ) : null}
      </View>
      {total === null ? (
        <Button
          title="Оценить"
          variant="secondary"
          onPress={() =>
            router.push({ pathname: '/value-check', params: { activityId: activity.id } })
          }
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: spacing.md },
  info: { flex: 1, gap: spacing.xs },
  category: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  title: { fontFamily: fonts.headingBold, fontSize: 17, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  result: { fontFamily: fonts.body, fontSize: 14, color: colors.text },
  score: {
    width: 60,
    height: 60,
    borderRadius: radius.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  total: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 28, color: colors.white },
  max: { fontFamily: fonts.body, fontSize: 11, color: colors.white },
});
