import Feather from '@expo/vector-icons/Feather';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Pill } from '@/components/Pill';
import { activityIcons, activityLabels } from '@/lib/format';
import { useSaveProfile } from '@/lib/queries';
import { activityColors, colors, fonts, minTouch, spacing } from '@/theme';
import type { ActivityCategory, Target } from '@/types';

const GRADES = [9, 10, 11];
const TARGETS: { value: Target; label: string }[] = [
  { value: 'usa', label: 'США' },
  { value: 'europe', label: 'Европа' },
  { value: 'asia', label: 'Азия' },
  { value: 'unknown', label: 'Пока не знаю' },
];
const INTERESTS: ActivityCategory[] = [
  'academics', 'technology', 'volunteering', 'leadership', 'debate', 'entrepreneurship', 'art', 'sport', 'media',
];

// Shown once. The root layout opens the tabs as soon as the profile is saved.
export default function OnboardingScreen() {
  const [grade, setGrade] = useState<number | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [interests, setInterests] = useState<ActivityCategory[]>([]);
  const [consent, setConsent] = useState(false);
  const save = useSaveProfile();

  const toggle = (c: ActivityCategory) =>
    setInterests(interests.includes(c) ? interests.filter((i) => i !== c) : [...interests, c]);

  const submit = () => {
    if (!grade || !target || !consent) return;
    save.mutate({ grade, target, interests, parent_consent: true });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Это Qadam" subtitle="Три вопроса, и начнём" />

        <Question title="В каком ты классе?">
          {GRADES.map((g) => (
            <Pill key={g} label={`${g} класс`} active={grade === g} onPress={() => setGrade(g)} />
          ))}
        </Question>
        <Question title="Куда мечтаешь поступить?">
          {TARGETS.map((t) => (
            <Pill key={t.value} label={t.label} active={target === t.value} onPress={() => setTarget(t.value)} />
          ))}
        </Question>
        <Question title="Что тебе интересно?" hint="Можно несколько или пропустить">
          {INTERESTS.map((c) => (
            <Pill
              key={c}
              label={activityLabels[c]}
              icon={activityIcons[c]}
              color={activityColors[c]}
              active={interests.includes(c)}
              onPress={() => toggle(c)}
            />
          ))}
        </Question>

        <Card>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: consent }}
            onPress={() => setConsent(!consent)}
            style={styles.consent}>
            <View style={[styles.box, consent && styles.boxChecked]}>
              {consent ? <Feather name="check" size={18} color={colors.white} /> : null}
            </View>
            <Text style={styles.consentText}>
              Мой родитель или опекун знает, что я пользуюсь Qadam, и согласен
            </Text>
          </Pressable>
          <Text style={styles.hint}>
            Qadam хранит твой класс, цель, интересы, журнал и записи на мероприятия. Ответы в чате
            обрабатывает ИИ-сервис Groq. Имя и почту мы не спрашиваем.
          </Text>
        </Card>

        {save.error ? <Text style={styles.error}>Не удалось сохранить: {save.error.message}</Text> : null}
        <Button
          title="Начать"
          icon="arrow-right"
          onPress={submit}
          loading={save.isPending}
          disabled={!grade || !target || !consent}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.question}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.pills}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.xl },
  question: { gap: spacing.sm },
  title: { fontFamily: fonts.heading, fontSize: 19, letterSpacing: -0.5, color: colors.text },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: spacing.xs },
  hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  consent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouch },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  boxChecked: { backgroundColor: colors.primary },
  consentText: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 20, color: colors.text },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger, textAlign: 'center' },
});
