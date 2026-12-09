import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { SectionHeading } from '@/components/SectionHeading';
import type { Plan, QadamEvent } from '@/types';
import { colors, fonts, minTouch, spacing } from '@/theme';

// The plan from onboarding, by period. Steps with an event link to its card.
// `events` is the current feed: an event that has left the feed shows as plain text.
export function PlanCard({ plan, events }: { plan: Plan; events: QadamEvent[] | undefined }) {
  const byId = new Map((events ?? []).map((e) => [e.id, e]));

  return (
    <View style={styles.wrap}>
      <SectionHeading eyebrow="ТВОЙ ПЛАН" title="Шаги до поступления" />
      {plan.summary ? <Text style={styles.summary}>{plan.summary}</Text> : null}
      {plan.periods.map((period, i) => (
        <Card key={period.title} style={i === 0 && styles.current}>
          <View style={styles.periodTop}>
            <Text style={styles.period}>{period.title}</Text>
            {i === 0 ? <Text style={styles.now}>СЕЙЧАС</Text> : null}
          </View>
          {period.steps.map((step) => {
            const event = step.event_id ? byId.get(step.event_id) : undefined;
            return (
              <View key={step.text} style={styles.step}>
                <View style={styles.dot} />
                <View style={styles.stepMain}>
                  <Text style={styles.text}>{step.text}</Text>
                  {event ? (
                    <Pressable
                      accessibilityRole="link"
                      style={styles.link}
                      onPress={() => router.push(`/opportunities/${event.id}`)}>
                      <Feather name="zap" size={14} color={colors.primary} />
                      <Text style={styles.linkText} numberOfLines={2}>
                        {event.title}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })}
        </Card>
      ))}
      <Text style={styles.note}>
        {plan.source === 'ai' ? 'План составил ИИ по твоим ответам. ' : ''}Это ориентир, а не гарантия поступления.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, marginTop: spacing.md },
  summary: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  current: { backgroundColor: '#FFF4E0' },
  periodTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  period: { fontFamily: fonts.heading, fontSize: 17, color: colors.text },
  now: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 1, color: colors.primary },
  step: { flexDirection: 'row', gap: spacing.md },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.dark,
  },
  stepMain: { flex: 1 },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  link: { minHeight: minTouch, flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.primary },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
