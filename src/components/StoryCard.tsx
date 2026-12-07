import { StyleSheet, Text, View } from 'react-native';

import { activityIcons, activityLabels } from '@/lib/format';
import { activityColors, colors, fonts, spacing } from '@/theme';
import type { RevealStory } from '@/types';

import { Card } from './Card';
import { CommonAppText } from './CommonAppText';
import { IconTile } from './IconTile';
import { Pill } from './Pill';

export function StoryCard({ story }: { story: RevealStory }) {
  const frequency = [
    story.hours_per_week ? `${String(story.hours_per_week).replace('.', ',')} ч в неделю` : null,
    story.weeks ? `недель: ${story.weeks}` : null,
  ].filter(Boolean);

  return (
    <Card>
      <Text style={styles.eyebrow}>ТВОЯ ИСТОРИЯ</Text>
      <View style={styles.row}>
        <IconTile name={activityIcons[story.category]} color={activityColors[story.category]} />
        <View style={styles.flex}>
          <Text style={styles.title}>{story.title}</Text>
          <Text style={styles.muted}>{story.role}</Text>
        </View>
      </View>
      <Text style={styles.muted}>{[activityLabels[story.category], ...frequency].join(' · ')}</Text>
      {story.result ? <Text style={styles.muted}>Результат: {story.result}</Text> : null}
      <Text style={styles.label}>Что увидит приёмная комиссия</Text>
      <View style={styles.pills}>
        {story.strengths.map((s) => (
          <Pill key={s} label={s} />
        ))}
      </View>
      <CommonAppText text={story.common_app_text} />
      <Text style={styles.hint}>Проверь, что всё правда. Если нет, нажми «Уточнить».</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  eyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 1.2, color: colors.primary },
  title: { fontFamily: fonts.heading, fontSize: 18, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.textMuted },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
});
