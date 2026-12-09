import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { pathMeta, pathRoute } from '@/lib/format';
import { usePath } from '@/lib/queries';
import { colors, fonts, minTouch, spacing } from '@/theme';

const GRADES = [9, 10, 11] as const;

export default function PathScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: path, isLoading, error } = usePath(id);

  if (!path) {
    return (
      <Screen>
        <BackButton fallback="/paths" />
        {isLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={styles.muted}>История не найдена{error ? `: ${error.message}` : ''}</Text>
        )}
      </Screen>
    );
  }

  return (
    <Screen>
      <BackButton fallback="/paths" />
      {path.direction ? <Text style={styles.direction}>{path.direction.toUpperCase()}</Text> : null}
      <Text style={styles.title}>{pathRoute(path)}</Text>
      {pathMeta(path) ? <Text style={styles.muted}>{pathMeta(path)}</Text> : null}

      {GRADES.map((grade) => {
        const steps = path.path_steps.filter((s) => s.grade === grade);
        if (!steps.length) return null;
        return (
          <Card key={grade}>
            <Text style={styles.grade}>{grade} класс</Text>
            {steps.map((step) => (
              <View key={step.id} style={styles.step}>
                <View style={styles.dot} />
                <View style={styles.stepMain}>
                  <Text style={styles.body}>{step.text}</Text>
                  {step.event_id ? (
                    <Pressable
                      accessibilityRole="link"
                      style={styles.link}
                      onPress={() => router.push(`/opportunities/${step.event_id}`)}>
                      <Feather name="zap" size={14} color={colors.primary} />
                      <Text style={styles.linkText} numberOfLines={2}>
                        {step.events?.title ?? 'Открыть мероприятие'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ))}
          </Card>
        );
      })}

      {path.advice ? (
        <Card style={styles.advice}>
          <Text style={styles.adviceTitle}>Совет от {path.display_name}</Text>
          <Text style={styles.body}>{path.advice}</Text>
        </Card>
      ) : null}

      <Button
        title="Запросить встречу"
        icon="calendar"
        onPress={() => router.push({ pathname: '/paths/request', params: { pathId: path.id } })}
      />
      <Text style={styles.note}>Каждый путь индивидуален — это ориентир, а не гарантия</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  direction: { fontFamily: fonts.bodySemiBold, fontSize: 12, letterSpacing: 1, color: colors.primary },
  title: { fontFamily: fonts.heading, fontSize: 28, letterSpacing: -1, color: colors.text, lineHeight: 33 },
  muted: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted },
  grade: { fontFamily: fonts.heading, fontSize: 18, color: colors.text },
  step: { flexDirection: 'row', gap: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 6, backgroundColor: colors.accent, borderWidth: 1.5, borderColor: colors.dark },
  stepMain: { flex: 1 },
  body: { fontFamily: fonts.body, fontSize: 15, color: colors.text, lineHeight: 22 },
  link: { minHeight: minTouch, flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.primary },
  advice: { backgroundColor: '#FFF4E0' },
  adviceTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.text },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
