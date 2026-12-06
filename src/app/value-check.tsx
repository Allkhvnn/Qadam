import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityFields } from '@/components/ActivityFields';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScoreGauge } from '@/components/ScoreGauge';
import { WhatIfSimulator } from '@/components/WhatIfSimulator';
import { activityToForm, EMPTY_FORM, formError, formToActivity } from '@/lib/activityForm';
import { sumCriteria } from '@/lib/criteria';
import { useActivities, useSaveActivity, useScoreActivity } from '@/lib/queries';
import { colors, fonts, spacing } from '@/theme';
import type { CriteriaValues } from '@/types';

export default function ValueCheckScreen() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  // Opened from the journal: score an existing activity instead of creating a new one.
  const { activityId } = useLocalSearchParams<{ activityId?: string }>();
  const existing = useActivities().data?.find((a) => a.id === activityId);
  const [linkedId, setLinkedId] = useState(existing?.id);
  const [form, setForm] = useState(() => (existing ? activityToForm(existing) : EMPTY_FORM));
  const [invalid, setInvalid] = useState<string | null>(null);
  const save = useSaveActivity();
  // What-if choices; null means "same as the AI score".
  const [simulated, setSimulated] = useState<CriteriaValues | null>(null);
  const { mutate, data: score, isPending, error, reset } = useScoreActivity();

  const scrollToTop = () => scrollRef.current?.scrollTo({ y: 0, animated: false });

  const submit = () => {
    Keyboard.dismiss();
    const problem = formError(form);
    setInvalid(problem);
    if (problem) return;
    setSimulated(null);
    const { title, role, hours_per_week, weeks, result } = formToActivity(form);
    mutate(
      {
        title,
        role: role ?? '',
        hours_per_week,
        weeks,
        result: result ?? '',
        description: form.description,
      },
      { onSuccess: scrollToTop },
    );
  };

  const editForm = () => {
    reset();
    save.reset();
    setSimulated(null);
    scrollToTop();
  };

  const startOver = () => {
    setForm(EMPTY_FORM);
    setLinkedId(undefined);
    editForm();
  };

  // The AI score is saved, not the simulated one.
  const saveToJournal = () => {
    if (!score) return;
    save.mutate({ id: linkedId, activity: { ...formToActivity(form), score, total: score.total } });
  };

  const message = invalid ?? error?.message;
  const values = simulated ?? score;
  const total = values ? sumCriteria(values) : 0;
  const diff = score ? total - score.total : 0;
  const changed = !!score && !!simulated && JSON.stringify(pick(simulated)) !== JSON.stringify(pick(score));

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <BackButton fallback="/" />
          <Text style={styles.title}>Проверка ценности</Text>

          {score && values ? (
            <>
              <Card>
                <Text style={styles.activity}>{form.title}</Text>
                <ScoreGauge total={total} />
                <Text style={[styles.diff, diff > 0 && { color: colors.primary }]}>
                  {changed
                    ? `Оценка ИИ: ${score.total} · разница ${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)}`
                    : 'Оценка ИИ по 5 критериям'}
                </Text>
              </Card>

              <Card>
                <Text style={styles.cardTitle}>А что, если?</Text>
                <Text style={styles.muted}>Меняй варианты и смотри, как растёт оценка</Text>
                <WhatIfSimulator score={score} values={values} onChange={setSimulated} />
                {changed ? (
                  <Button title="Сбросить" variant="secondary" onPress={() => setSimulated(null)} />
                ) : null}
              </Card>

              {score.tips.length ? (
                <Card>
                  <Text style={styles.cardTitle}>Как усилить</Text>
                  {score.tips.map((tip, i) => (
                    <View key={i} style={styles.tip}>
                      <Feather name="trending-up" size={18} color={colors.primary} />
                      <View style={styles.flex}>
                        <Text style={styles.tipTitle}>{tip.title}</Text>
                        <Text style={styles.muted}>{tip.why}</Text>
                      </View>
                    </View>
                  ))}
                </Card>
              ) : null}

              {save.error ? (
                <Text style={styles.error}>Не удалось сохранить: {save.error.message}</Text>
              ) : null}
              {save.isSuccess ? (
                <>
                  <Text style={styles.saved}>✓ Сохранено в журнал</Text>
                  <Button title="Открыть журнал" onPress={() => router.dismissTo('/journal')} />
                  <Button title="Оценить другую активность" variant="secondary" onPress={startOver} />
                </>
              ) : (
                <>
                  <Button
                    title="Сохранить в журнал"
                    onPress={saveToJournal}
                    loading={save.isPending}
                  />
                  <Button
                    title="Изменить описание"
                    variant="secondary"
                    onPress={editForm}
                    disabled={save.isPending}
                  />
                </>
              )}
            </>
          ) : (
            <>
              <Text style={styles.muted}>Опиши активность, и ИИ оценит её по 5 критериям</Text>
              <Card style={styles.form}>
                <ActivityFields form={form} onChange={setForm} withDescription />
                <Text style={styles.hint}>
                  Текст отправляется ИИ-сервису. Не указывай имена, телефоны и адреса.
                </Text>
              </Card>
              {message ? <Text style={styles.error}>{message}</Text> : null}
              <Button
                title="Оценить"
                onPress={submit}
                loading={isPending}
                disabled={!form.title.trim()}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function pick({ level, role, duration, result, selectivity }: CriteriaValues) {
  return [level, role, duration, result, selectivity];
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
  title: { fontFamily: fonts.heading, fontSize: 28, color: colors.text },
  activity: { fontFamily: fonts.headingBold, fontSize: 17, color: colors.text, textAlign: 'center' },
  diff: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  cardTitle: { fontFamily: fonts.headingBold, fontSize: 18, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  tip: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.xs },
  tipTitle: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  form: { gap: spacing.lg },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  saved: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.primary, textAlign: 'center' },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger, textAlign: 'center' },
});
