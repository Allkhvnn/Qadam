import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { activityHours, formatHours } from '@/lib/activityForm';
import { categoryIcons, categoryLabels } from '@/lib/format';
import { categoryColors, colors, fonts, spacing } from '@/theme';
import type { Activity } from '@/types';

import { Button } from './Button';
import { Card } from './Card';
import { DeleteActivity } from './DeleteActivity';
import { IconTile } from './IconTile';
import { ScoreBadge } from './ScoreBadge';

export function ActivityCard({ activity }: { activity: Activity }) {
  const { category, total } = activity;
  const hours = activityHours(activity);
  const meta = [hours > 0 ? formatHours(hours) : null, activity.role, activity.result]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card>
      <View style={styles.row}>
        <IconTile
          name={category ? categoryIcons[category] : 'star'}
          color={category ? categoryColors[category] : colors.primary}
        />
        <View style={styles.info}>
          {category ? (
            <Text style={styles.eyebrow}>{categoryLabels[category].toUpperCase()}</Text>
          ) : null}
          <Text style={styles.title}>{activity.title}</Text>
          {meta ? <Text style={styles.meta}>{meta}</Text> : null}
        </View>
        {total !== null ? <ScoreBadge total={total} /> : null}
      </View>
      {total === null ? (
        <Button
          title="Оценить"
          variant="secondary"
          icon="target"
          onPress={() =>
            router.push({ pathname: '/value-check', params: { activityId: activity.id } })
          }
        />
      ) : null}
      <DeleteActivity id={activity.id} title={activity.title} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  info: { flex: 1, gap: 2 },
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 0.6, color: colors.textMuted },
  title: { fontFamily: fonts.heading, fontSize: 16, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.textMuted },
});
