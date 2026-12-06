import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { ScoreGauge } from '@/components/ScoreGauge';
import { WhatIfSimulator } from '@/components/WhatIfSimulator';
import { sumCriteria } from '@/lib/criteria';
import { useScoreActivity } from '@/lib/queries';
import { colors, fonts, minTouch, radius, spacing } from '@/theme';
import type { CriteriaValues } from '@/types';

const EMPTY_FORM = { title: '', role: '', hours: '', weeks: '', result: '', description: '' };

function toNumber(text: string) {
  const n = Number(text.replace(',', '.'));
  return text.trim() && Number.isFinite(n) ? n : null;
}

export default function ValueCheckScreen() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  // What-if choices; null means "same as the AI score".
  const [simulated, setSimulated] = useState<CriteriaValues | null>(null);
  const { mutate, data: score, isPending, error, reset } = useScoreActivity();

  const set = (key: keyof typeof EMPTY_FORM) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const scrollToTop = () => scrollRef.current?.scrollTo({ y: 0, animated: false });

  const submit = () => {
    Keyboard.dismiss();
    setSimulated(null);
    mutate(
      {
        title: form.title,
        role: form.role,
        hours_per_week: toNumber(form.hours),
        weeks: toNumber(form.weeks),
        result: form.result,
        description: form.description,
      },
      { onSuccess: scrollToTop },
    );
  };

  const editForm = () => {
    reset();
    setSimulated(null);
    scrollToTop();
  };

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
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Назад"
            style={styles.back}>
            <Feather name="arrow-left" size={22} color={colors.text} />
          </Pressable>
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

              <Button title="Изменить описание" variant="secondary" onPress={editForm} />
            </>
          ) : (
            <>
              <Text style={styles.muted}>Опиши активность, и ИИ оценит её по 5 критериям</Text>
              <Card style={styles.form}>
                <Field
                  label="Название *"
                  placeholder="Например, школьный экоклуб"
                  value={form.title}
                  onChangeText={set('title')}
                  maxLength={120}
                />
                <Field
                  label="Твоя роль"
                  placeholder="Например, организатор"
                  value={form.role}
                  onChangeText={set('role')}
                  maxLength={120}
                />
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <Field
                      label="Часов в неделю"
                      placeholder="3"
                      value={form.hours}
                      onChangeText={set('hours')}
                      keyboardType="decimal-pad"
                      maxLength={5}
                    />
                  </View>
                  <View style={styles.flex}>
                    <Field
                      label="Сколько недель"
                      placeholder="12"
                      value={form.weeks}
                      onChangeText={set('weeks')}
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                  </View>
                </View>
                <Field
                  label="Результат"
                  placeholder="Например, собрали 200 кг бумаги"
                  value={form.result}
                  onChangeText={set('result')}
                  maxLength={300}
                />
                <Field
                  label="Подробнее"
                  placeholder="Что делал(а), какой уровень, был ли отбор"
                  value={form.description}
                  onChangeText={set('description')}
                  maxLength={1000}
                  multiline
                />
                <Text style={styles.hint}>
                  Текст отправляется ИИ-сервису. Не указывай имена, телефоны и адреса.
                </Text>
              </Card>
              {error ? <Text style={styles.error}>{error.message}</Text> : null}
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
  back: {
    width: minTouch,
    height: minTouch,
    borderRadius: radius.button,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.heading, fontSize: 28, color: colors.text },
  activity: { fontFamily: fonts.headingBold, fontSize: 17, color: colors.text, textAlign: 'center' },
  diff: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  cardTitle: { fontFamily: fonts.headingBold, fontSize: 18, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  tip: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.xs },
  tipTitle: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  form: { gap: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger, textAlign: 'center' },
});
