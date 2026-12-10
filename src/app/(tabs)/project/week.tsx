import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DangerCard } from '@/components/DangerCard';
import { Field } from '@/components/Field';
import { Screen } from '@/components/Screen';
import { isDanger, useProject, useProjectAI, useUpdateProject, useUpdateWeek } from '@/lib/queries';
import { colors, fonts, spacing } from '@/theme';
import type { WeekFeedback } from '@/types';

type StuckReply = { smaller_step: string; alternative: string };

// One week: task, report, the mentor's answer, and help when stuck.
export default function WeekScreen() {
  const { week: weekParam } = useLocalSearchParams<{ week: string }>();
  const { data: project } = useProject();
  const week = project?.project_weeks.find((w) => w.week === Number(weekParam));
  const review = useProjectAI<WeekFeedback>();
  const stuck = useProjectAI<StuckReply>();
  const updateWeek = useUpdateWeek();
  const updateProject = useUpdateProject();

  const [text, setText] = useState(week?.report_text ?? '');
  const [url, setUrl] = useState(week?.report_url ?? '');
  const [stuckOpen, setStuckOpen] = useState(false);
  const [stuckText, setStuckText] = useState('');
  const [danger, setDanger] = useState<string | null>(null);

  if (!project || !week) {
    return (
      <Screen>
        <BackButton fallback="/project" />
        {project === undefined ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.muted}>Неделя не найдена</Text>}
      </Screen>
    );
  }

  const submit = async () => {
    const report = { report_text: text.trim(), report_url: url.trim() || null };
    // Saved first, so the report is not lost if the AI does not answer.
    await updateWeek.mutateAsync({ id: week.id, ...report, status: 'submitted', submitted_at: new Date().toISOString() });
    const reply = await review.mutateAsync({
      action: 'review',
      task: week.task,
      deliverable: week.deliverable,
      ...report,
    });
    if (isDanger(reply)) return setDanger(reply.text);
    await updateWeek.mutateAsync({ id: week.id, status: reply.status, feedback: reply });
    const others = project.project_weeks.filter((w) => w.id !== week.id);
    if (reply.status === 'accepted' && others.every((w) => w.status === 'accepted')) {
      await updateProject.mutateAsync({ id: project.id, status: 'done', completed_at: new Date().toISOString() });
    }
  };

  const askStuck = () =>
    stuck.mutate(
      { action: 'stuck', task: week.task, deliverable: week.deliverable, text: stuckText.trim() },
      { onSuccess: (reply) => isDanger(reply) && setDanger(reply.text) },
    );

  const feedback = week.feedback;
  const busy = review.isPending || updateWeek.isPending || updateProject.isPending;
  const error = review.error ?? updateWeek.error ?? updateProject.error;
  const stuckReply = stuck.data && !isDanger(stuck.data) ? stuck.data : null;

  return (
    <Screen>
      <BackButton fallback="/project" />
      <Text style={styles.eyebrow}>НЕДЕЛЯ {week.week} ИЗ {project.project_weeks.length}</Text>
      <Text style={styles.title}>{week.task}</Text>

      <Card>
        <Text style={styles.label}>Что сдать</Text>
        <Text style={styles.body}>{week.deliverable}</Text>
        {week.tip ? (
          <>
            <Text style={styles.label}>Как начать</Text>
            <Text style={styles.body}>{week.tip}</Text>
          </>
        ) : null}
      </Card>

      {danger ? <DangerCard text={danger} /> : null}

      {feedback && !busy ? (
        <Card style={feedback.status === 'accepted' ? styles.accepted : styles.needsWork}>
          <View style={styles.verdict}>
            <Feather
              name={feedback.status === 'accepted' ? 'check-circle' : 'edit-3'}
              size={20}
              color={colors.dark}
            />
            <Text style={styles.verdictText}>{feedback.status === 'accepted' ? 'Принято' : 'Нужно доработать'}</Text>
          </View>
          <Text style={styles.label}>Что получилось</Text>
          <Text style={styles.body}>{feedback.good}</Text>
          <Text style={styles.label}>{feedback.status === 'accepted' ? 'Что можно улучшить' : 'Что доделать'}</Text>
          <Text style={styles.body}>{feedback.improve}</Text>
          <Text style={styles.label}>Следующий шаг</Text>
          <Text style={styles.body}>{feedback.next}</Text>
        </Card>
      ) : null}

      {week.status !== 'accepted' ? (
        <>
          <Field
            label="Отчёт: что сделано за неделю"
            placeholder="Что сделал(а), какие цифры получились, что было сложно"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={2000}
          />
          <Field
            label="Ссылка (необязательно)"
            placeholder="Фото, таблица, документ"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            keyboardType="url"
            maxLength={500}
          />
          <Text style={styles.hint}>ИИ не открывает ссылки: главное опиши в тексте.</Text>
          {busy ? (
            <View style={styles.wait}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.muted}>Наставник читает отчёт…</Text>
            </View>
          ) : null}
          {error ? <Text style={styles.error}>{error.message}</Text> : null}
          <Button
            title={error && week.status === 'submitted' ? 'Отправить ещё раз' : 'Отправить на проверку'}
            icon="send"
            disabled={busy || !text.trim()}
            onPress={() => submit().catch(() => {})}
          />

          {stuckOpen ? (
            <Card>
              <Field
                label="Где застрял(а)?"
                placeholder="Например: не знаю, как договориться с поликлиникой"
                value={stuckText}
                onChangeText={setStuckText}
                multiline
                maxLength={1000}
              />
              <Button title="Помоги" variant="secondary" loading={stuck.isPending} onPress={askStuck} />
              {stuck.error ? <Text style={styles.error}>{stuck.error.message}</Text> : null}
              {stuckReply ? (
                <>
                  <Text style={styles.label}>Шаг поменьше — можно сегодня</Text>
                  <Text style={styles.body}>{stuckReply.smaller_step}</Text>
                  <Text style={styles.label}>Другой путь</Text>
                  <Text style={styles.body}>{stuckReply.alternative}</Text>
                </>
              ) : null}
            </Card>
          ) : (
            <Button title="Я застрял(а)" icon="help-circle" variant="secondary" onPress={() => setStuckOpen(true)} />
          )}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 12, letterSpacing: 1, color: colors.primary },
  title: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 29, letterSpacing: -0.6, color: colors.text },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  hint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger },
  wait: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, justifyContent: 'center' },
  accepted: { backgroundColor: '#E6F6F1' },
  needsWork: { backgroundColor: '#FFF4E0' },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  verdictText: { fontFamily: fonts.heading, fontSize: 18, color: colors.text },
});
