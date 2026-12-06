import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityFields } from '@/components/ActivityFields';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ScoreBadge } from '@/components/ScoreBadge';
import { ScoreGauge } from '@/components/ScoreGauge';
import { SectionHeading } from '@/components/SectionHeading';
import { WhatIfSimulator } from '@/components/WhatIfSimulator';
import { activityToForm, EMPTY_FORM, formError, formToActivity } from '@/lib/activityForm';
import { CRITERIA, scoreTone, sumCriteria } from '@/lib/criteria';
import { categoryIcons } from '@/lib/format';
import { useActivities, useSaveActivity, useScoreActivity } from '@/lib/queries';
import { categoryColors, colors, fonts, spacing } from '@/theme';
import type { CriteriaValues } from '@/types';

const TIP_COLORS = [colors.greenSoft, colors.yellowSoft, colors.pinkSoft];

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
          <View style={styles.header}>
            <BackButton fallback="/" />
            <View style={styles.flex}>
              <Text style={styles.title}>Проверка ценности</Text>
              <Text style={styles.muted}>По 5 критериям, важным для вузов</Text>
            </View>
          </View>

          {score && values ? (
            <>
              <Card style={styles.activityCard}>
                <IconTile
                  name={form.category ? categoryIcons[form.category] : 'star'}
                  color={form.category ? categoryColors[form.category] : colors.primary}
                />
                <View style={styles.flex}>
                  <Text style={styles.eyebrow}>ТВОЯ АКТИВНОСТЬ</Text>
                  <Text style={styles.activity}>{form.title}</Text>
                </View>
              </Card>

              <Card style={{ backgroundColor: scoreTone(total).soft }}>
                <ScoreGauge total={total} />
                <View>
                  <Text style={styles.verdict}>{scoreTone(total).verdict}</Text>
                  <Text style={styles.diff}>
                    {changed
                      ? `Оценка ИИ: ${score.total} · разница ${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)}`
                      : 'Оценка ИИ'}
                  </Text>
                </View>
                <View style={styles.chips}>
                  {CRITERIA.map(({ key, label }) => (
                    <View key={key} style={styles.chip}>
                      <Text style={styles.chipLabel}>{label}</Text>
                      <Text style={styles.chipText}>{score.reasons[key]}</Text>
                    </View>
                  ))}
                </View>
              </Card>

              <Card>
                <SectionHeading eyebrow="СИМУЛЯТОР" title="А что, если…">
                  <ScoreBadge total={total} />
                </SectionHeading>
                <WhatIfSimulator score={score} values={values} onChange={setSimulated} />
                {changed ? (
                  <Button title="Сбросить" variant="secondary" onPress={() => setSimulated(null)} />
                ) : null}
              </Card>

              {score.tips.length ? (
                <View style={styles.tips}>
                  <SectionHeading eyebrow="СЛЕДУЮЩИЙ ШАГ" title="Как усилить" />
                  {score.tips.map((tip, i) => (
                    <Card key={i} style={[styles.tip, { backgroundColor: TIP_COLORS[i % TIP_COLORS.length] }]}>
                      <Feather name="trending-up" size={20} color={colors.dark} />
                      <View style={styles.flex}>
                        <Text style={styles.tipTitle}>{tip.title}</Text>
                        <Text style={styles.muted}>{tip.why}</Text>
                      </View>
                    </Card>
                  ))}
                </View>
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
                    icon="book-open"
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
              <Card style={styles.form}>
                <ActivityFields form={form} onChange={setForm} withDescription />
                <Text style={styles.hint}>
                  Текст отправляется ИИ-сервису. Не указывай имена, телефоны и адреса.
                </Text>
              </Card>
              {message ? <Text style={styles.error}>{message}</Text> : null}
              <Button
                title="Оценить"
                icon="target"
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
  content: { padding: spacing.xl, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { fontFamily: fonts.heading, fontSize: 24, letterSpacing: -0.8, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  activityCard: { flexDirection: 'row', alignItems: 'center' },
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 0.8, color: colors.textMuted },
  activity: { fontFamily: fonts.heading, fontSize: 16, color: colors.text },
  verdict: { fontFamily: fonts.heading, fontSize: 19, color: colors.text, textAlign: 'center' },
  diff: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.dark,
    backgroundColor: colors.card,
  },
  chipLabel: { fontFamily: fonts.heading, fontSize: 11, color: colors.text },
  chipText: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  tips: { gap: spacing.md },
  tip: { flexDirection: 'row', alignItems: 'center' },
  tipTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.text },
  form: { gap: spacing.lg },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  saved: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.primary, textAlign: 'center' },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger, textAlign: 'center' },
});
