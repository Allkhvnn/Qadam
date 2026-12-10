import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { colors, fonts, spacing } from '@/theme';
import { weeksLabel } from '@/lib/project';
import type { ProjectIdea } from '@/types';

const DIFFICULTY_COLORS = { лёгкий: colors.success, средний: colors.accent, сложный: '#FF6B8A' } as const;

// One project idea: problem, actions, measurable result, why universities value it.
export function ProjectIdeaCard({ idea, children }: { idea: ProjectIdea; children?: ReactNode }) {
  return (
    <Card>
      <View style={styles.top}>
        <View style={[styles.badge, { backgroundColor: DIFFICULTY_COLORS[idea.difficulty] ?? colors.accent }]}>
          <Text style={styles.badgeText}>{idea.difficulty}</Text>
        </View>
        <Text style={styles.weeks}>{weeksLabel(idea.weeks)}</Text>
      </View>
      <Text style={styles.title}>{idea.title}</Text>
      <Row icon="alert-circle" label="Проблема" text={idea.problem} />
      <Row icon="tool" label="Что сделаешь" text={idea.actions} />
      <Row icon="target" label="Результат" text={idea.result} />
      {idea.done_criteria?.length ? (
        <View style={styles.row}>
          <Text style={styles.label}>Проект готов, когда</Text>
          {idea.done_criteria.map((c) => (
            <View key={c} style={styles.criterion}>
              <Feather name="check-square" size={15} color={colors.primary} />
              <Text style={styles.text}>{c}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.why}>
        <Feather name="star" size={15} color={colors.dark} />
        <Text style={styles.whyText}>{idea.why_valued}</Text>
      </View>
      {idea.note ? <Text style={styles.note}>{idea.note}</Text> : null}
      {children}
    </Card>
  );
}

function Row({ icon, label, text }: { icon: keyof typeof Feather.glyphMap; label: string; text: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.labelRow}>
        <Feather name={icon} size={14} color={colors.textMuted} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, borderWidth: 1.5, borderColor: colors.dark },
  badgeText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.dark },
  weeks: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.textMuted },
  title: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 24, color: colors.text },
  row: { gap: 3 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  text: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  criterion: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', paddingTop: 2 },
  why: { flexDirection: 'row', gap: spacing.sm, backgroundColor: '#FFF4E0', borderRadius: 12, padding: spacing.md },
  whyText: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 13, lineHeight: 18, color: colors.text },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.primary },
});
