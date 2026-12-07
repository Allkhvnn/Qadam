import { StyleSheet, Text, View } from 'react-native';

import { activityHours, formatHours } from '@/lib/activityForm';
import { activityIcons, activityLabels } from '@/lib/format';
import { activityColors, colors, fonts, spacing } from '@/theme';
import type { Activity } from '@/types';

import { Card } from './Card';
import { CommonAppText } from './CommonAppText';
import { DeleteActivity } from './DeleteActivity';
import { IconTile } from './IconTile';
import { Pill } from './Pill';

export function ActivityCard({ activity }: { activity: Activity }) {
  const category = activity.category ?? 'other';
  const hours = activityHours(activity);
  const meta = [hours > 0 ? formatHours(hours) : null, activity.role, activity.result]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card>
      <View style={styles.row}>
        <IconTile name={activityIcons[category]} color={activityColors[category]} />
        <View style={styles.info}>
          <Text style={styles.eyebrow}>{activityLabels[category].toUpperCase()}</Text>
          <Text style={styles.title}>{activity.title}</Text>
          {meta ? <Text style={styles.meta}>{meta}</Text> : null}
        </View>
      </View>
      {activity.strengths.length ? (
        <View style={styles.pills}>
          {activity.strengths.map((s) => (
            <Pill key={s} label={s} />
          ))}
        </View>
      ) : null}
      {activity.common_app_text ? <CommonAppText text={activity.common_app_text} /> : null}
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
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
