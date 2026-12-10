import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field } from '@/components/Field';
import { Pill } from '@/components/Pill';
import { activityLabels } from '@/lib/format';
import { useBuildPlan, useEvents, useSaveProfile } from '@/lib/queries';
import { colors, fonts, minTouch, outlines, spacing } from '@/theme';
import type { ActivityCategory, Plan, Survey, Target } from '@/types';

type Key = 'grade' | 'city' | 'target' | 'major' | 'interests' | 'experience' | 'english' | 'hours' | 'change' | 'goal';
type Question = { key: Key; title: string; hint?: string; options: string[]; multi?: boolean; own?: boolean };

const INTERESTS: ActivityCategory[] = [
  'academics', 'technology', 'volunteering', 'leadership', 'debate', 'entrepreneurship', 'art', 'sport', 'media',
];
const TARGETS: Record<string, Target> = { США: 'usa', Европа: 'europe', Азия: 'asia', 'Пока не знаю': 'unknown' };
const OWN = 'Свой вариант';

const QUESTIONS: Question[] = [
  { key: 'grade', title: 'В каком ты классе?', options: ['9 класс', '10 класс', '11 класс'] },
  { key: 'city', title: 'Где ты живёшь?', options: ['Алматы', 'Астана', 'Шымкент', 'Караганда'], own: true },
  { key: 'target', title: 'Куда мечтаешь поступить?', options: Object.keys(TARGETS), own: true },
  {
    key: 'major',
    title: 'Какое направление тебе ближе?',
    options: ['IT', 'Медицина', 'Бизнес и экономика', 'Инженерия', 'Гуманитарные науки', 'Искусство и дизайн', 'Пока не знаю'],
    own: true,
  },
  {
    key: 'interests',
    title: 'Что тебе интересно?',
    hint: 'Можно несколько',
    options: INTERESTS.map((c) => activityLabels[c]),
    multi: true,
    own: true,
  },
  {
    key: 'experience',
    title: 'Что ты уже делал(а)?',
    hint: 'Можно несколько. Любой опыт считается',
    options: ['Олимпиады', 'Свой проект', 'Волонтёрство', 'Спорт', 'Творчество', 'Подработка или помощь семье', 'Пока ничего'],
    multi: true,
    own: true,
  },
  {
    key: 'english',
    title: 'Как у тебя с английским?',
    options: ['Только начинаю', 'Средний (B1)', 'Хороший (B2 и выше)', 'Есть IELTS или TOEFL'],
  },
  {
    key: 'hours',
    title: 'Сколько часов в неделю готов(а) тратить?',
    hint: 'Кроме уроков',
    options: ['2–3 часа', 'Около 5 часов', '10 часов и больше'],
  },
  {
    key: 'change',
    title: 'Что бы ты хотел(а) изменить вокруг себя?',
    hint: 'Можно несколько. Из этого вырастет твой проект',
    options: ['Экология и мусор', 'Доступность для людей с инвалидностью', 'Школа и учёба', 'Животные', 'Здоровье и спорт', 'Помощь пожилым', 'Технологии в городе или селе', 'Пока не знаю'],
    multi: true,
    own: true,
  },
  {
    key: 'goal',
    title: 'Главная цель на этот год?',
    options: ['Победить в олимпиаде', 'Сделать свой проект', 'Поехать на летнюю программу', 'Получить стипендию', 'Волонтёрский опыт'],
    own: true,
  },
];

// Shown once (and again after "Начать заново"). The root layout opens the tabs as soon as the profile is saved.
export default function OnboardingScreen() {
  const [step, setStep] = useState(0); // QUESTIONS.length = consent screen
  const [answers, setAnswers] = useState<Partial<Record<Key, string[]>>>({});
  const [own, setOwn] = useState<Partial<Record<Key, string>>>({});
  const [ownOpen, setOwnOpen] = useState<Partial<Record<Key, boolean>>>({});
  const [consent, setConsent] = useState(false);
  const { data: events } = useEvents(); // loaded while the student answers
  const build = useBuildPlan();
  const save = useSaveProfile();

  const question = QUESTIONS[step];
  const picked = (key: Key) => [
    ...(answers[key] ?? []),
    ...(ownOpen[key] && own[key]?.trim() ? [own[key]!.trim()] : []),
  ];

  const choose = (q: Question, option: string) => {
    const current = answers[q.key] ?? [];
    if (q.multi) {
      setAnswers({ ...answers, [q.key]: current.includes(option) ? current.filter((o) => o !== option) : [...current, option] });
      return;
    }
    setAnswers({ ...answers, [q.key]: [option] });
    setOwnOpen({ ...ownOpen, [q.key]: false });
    setStep(step + 1); // single choice: next question right away
  };

  const toggleOwn = (q: Question) => {
    const open = !ownOpen[q.key];
    setOwnOpen({ ...ownOpen, [q.key]: open });
    if (open && !q.multi) setAnswers({ ...answers, [q.key]: [] });
  };

  const survey = (): Survey => {
    const one = (key: Key) => picked(key)[0] ?? '';
    return {
      grade: Number(one('grade').slice(0, 2)) as 9 | 10 | 11,
      city: one('city') || null,
      target: one('target'),
      major: one('major'),
      interests: picked('interests'),
      experience: picked('experience'),
      english: one('english'),
      hours: one('hours'),
      goal: one('goal'),
      change: picked('change'),
    };
  };

  const finish = (plan: Plan | null) => {
    const s = survey();
    save.mutate({
      grade: s.grade,
      target: TARGETS[s.target] ?? 'unknown',
      interests: INTERESTS.filter((c) => s.interests.includes(activityLabels[c])),
      parent_consent: true,
      city: s.city,
      survey: s,
      plan,
    });
  };

  const submit = () => {
    if (!consent) return;
    build.mutate({ survey: survey(), events: events ?? [] }, { onSuccess: (plan) => finish(plan) });
  };

  if (build.isPending || build.isSuccess) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        {save.error ? (
          <>
            <Text style={styles.error}>Не удалось сохранить: {save.error.message}</Text>
            <Button title="Повторить" onPress={() => build.data && finish(build.data)} loading={save.isPending} />
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.title}>Составляю твой план…</Text>
            <Text style={styles.hint}>Подбираю шаги и мероприятия под твои ответы</Text>
          </>
        )}
      </SafeAreaView>
    );
  }

  const canGoOn = question ? picked(question.key).length > 0 : consent;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        {step > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Назад" style={styles.back} onPress={() => setStep(step - 1)}>
            <Feather name="arrow-left" size={22} color={colors.text} />
          </Pressable>
        ) : (
          <Text style={styles.brand}>Qadam</Text>
        )}
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${((step + 1) / (QUESTIONS.length + 1)) * 100}%` }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {question ? (
          <>
            {step === 0 ? <Text style={styles.hint}>10 коротких вопросов — и у тебя будет план до поступления</Text> : null}
            <Text style={styles.title} accessibilityRole="header">
              {question.title}
            </Text>
            {question.hint ? <Text style={styles.hint}>{question.hint}</Text> : null}
            <View style={styles.pills}>
              {question.options.map((o) => (
                <Pill key={o} label={o} active={(answers[question.key] ?? []).includes(o)} onPress={() => choose(question, o)} />
              ))}
              {question.own ? (
                <Pill label={OWN} icon="edit-2" active={!!ownOpen[question.key]} onPress={() => toggleOwn(question)} />
              ) : null}
            </View>
            {ownOpen[question.key] ? (
              <Field
                label="Твой ответ"
                value={own[question.key] ?? ''}
                onChangeText={(t) => setOwn({ ...own, [question.key]: t })}
                maxLength={60}
                autoFocus
              />
            ) : null}
            {question.multi || ownOpen[question.key] ? (
              <Button title="Дальше" icon="arrow-right" disabled={!canGoOn} onPress={() => setStep(step + 1)} />
            ) : null}
          </>
        ) : (
          <>
            <Text style={styles.title}>Последний шаг</Text>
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
                Qadam хранит твои ответы, план, журнал и записи на мероприятия. Ответы обрабатывает ИИ-сервис Groq.
                Имя и почту мы не спрашиваем.
              </Text>
            </Card>
            {build.error ? (
              <>
                <Text style={styles.error}>{build.error.message}</Text>
                <Button title="Продолжить без плана" variant="secondary" onPress={() => finish(null)} loading={save.isPending} />
              </>
            ) : null}
            <Button title="Составить мой план" icon="map" onPress={submit} disabled={!consent} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { justifyContent: 'center', alignItems: 'center', padding: spacing.xl, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  brand: { fontFamily: fonts.heading, fontSize: 20, color: colors.text, minWidth: minTouch },
  back: {
    width: minTouch,
    height: minTouch,
    borderRadius: 14,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...outlines.small,
  },
  track: { flex: 1, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: colors.dark, backgroundColor: colors.white, overflow: 'hidden' },
  progress: { height: '100%', backgroundColor: colors.primary },
  content: { padding: spacing.xl, gap: spacing.lg },
  title: { fontFamily: fonts.heading, fontSize: 26, letterSpacing: -0.8, lineHeight: 31, color: colors.text, textAlign: 'left' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  hint: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.textMuted },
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
