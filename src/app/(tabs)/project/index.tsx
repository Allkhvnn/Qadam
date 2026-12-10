import Feather from '@expo/vector-icons/Feather';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DangerCard } from '@/components/DangerCard';
import { EventCard } from '@/components/EventCard';
import { Header } from '@/components/Header';
import { Pill } from '@/components/Pill';
import { ProjectIdeaCard } from '@/components/ProjectIdeaCard';
import { Screen } from '@/components/Screen';
import { SectionHeading } from '@/components/SectionHeading';
import { DEMO_IDEA, DEMO_WEEKS } from '@/lib/demoProject';
import { currentWeek, DRAFT_KEY, sentence, weeksLabel, type ProjectDraft } from '@/lib/project';
import {
  isDanger,
  useActivities,
  useCreateProject,
  useDeleteProject,
  useEvents,
  useProfile,
  useProject,
  useProjectAI,
} from '@/lib/queries';
import { colors, fonts, minTouch, spacing } from '@/theme';
import type { PersonalProject, ProjectIdea, ProjectWeek } from '@/types';

// One tap = three new ideas with this wish.
const WISHES = ['Попроще', 'Посложнее', 'Больше про людей', 'Больше про технологии', 'Про природу', 'Онлайн', 'В моём городе'];


export default function ProjectScreen() {
  const { data: project, isLoading, error, refetch } = useProject();

  return (
    <Screen>
      <Header title="Проект" subtitle="Свой проект с ИИ-наставником" />
      {isLoading ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <Card>
          <Text style={styles.muted}>Не удалось загрузить: {error.message}</Text>
          <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
        </Card>
      ) : project ? (
        <ProjectView project={project} />
      ) : (
        <IdeasView />
      )}
    </Screen>
  );
}

// ---------- no project yet: ideas ----------

function IdeasView() {
  const queryClient = useQueryClient();
  const { data: draft } = useQuery<ProjectDraft>({
    queryKey: DRAFT_KEY,
    queryFn: () => ({ ideas: [], wishes: [] }),
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const { data: profile } = useProfile();
  const { data: activities } = useActivities();
  const ai = useProjectAI<{ ideas: ProjectIdea[] }>();
  const createProject = useCreateProject();
  const [danger, setDanger] = useState<string | null>(null);
  const ideas = draft?.ideas ?? [];

  const suggest = (wish?: string) => {
    const wishes = wish ? [...(draft?.wishes ?? []), wish].slice(-3) : (draft?.wishes ?? []);
    ai.mutate(
      {
        action: 'ideas',
        survey: profile?.survey ?? { grade: profile?.grade, city: profile?.city },
        activities: (activities ?? []).map((a) => a.title),
        wishes,
        exclude: ideas.map((i) => i.title),
      },
      {
        onSuccess: (answer) => {
          if (isDanger(answer)) return setDanger(answer.text);
          setDanger(null);
          queryClient.setQueryData<ProjectDraft>(DRAFT_KEY, { ideas: answer.ideas, wishes });
        },
      },
    );
  };

  const loadDemo = () => {
    const now = new Date().toISOString();
    createProject.mutate({
      idea: DEMO_IDEA,
      interview: { demo: true },
      event_ids: [],
      weeks: DEMO_WEEKS.map((w) => ({ ...w, submitted_at: w.report_text ? now : undefined })),
    });
  };

  return (
    <>
      {!ideas.length ? (
        <Card>
          <Text style={styles.lead}>
            ИИ предложит 3 идеи проекта под твой город и интересы, разобьёт выбранную на недели и будет проверять
            твои отчёты, как наставник.
          </Text>
          <Button title="Подобрать проект" icon="zap" variant="accent" loading={ai.isPending} onPress={() => suggest()} />
        </Card>
      ) : null}

      {danger ? <DangerCard text={danger} /> : null}
      {ai.error ? (
        <Card>
          <Text style={styles.error}>{ai.error.message}</Text>
          <Button title="Повторить" variant="secondary" onPress={() => suggest()} />
        </Card>
      ) : null}

      {ideas.length ? (
        <>
          <SectionHeading eyebrow="ИДЕИ ДЛЯ ТЕБЯ" title="Выбери проект" />
          <Text style={styles.muted}>Не то? Нажми, и появятся 3 новые идеи:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsWrap}
            contentContainerStyle={styles.chips}>
            {WISHES.map((w) => (
              <Pill key={w} label={w} active={draft?.wishes.includes(w)} onPress={() => !ai.isPending && suggest(w)} />
            ))}
            <Pill label="Другие идеи" icon="refresh-cw" onPress={() => !ai.isPending && suggest()} />
          </ScrollView>
          {ai.isPending ? <ActivityIndicator color={colors.primary} /> : null}
          {ideas.map((idea, i) => (
            <ProjectIdeaCard key={idea.title} idea={idea}>
              <View style={styles.actions}>
                <View style={styles.action}>
                  <Button
                    title="Выбрать"
                    onPress={() => router.push({ pathname: '/project/idea', params: { i: String(i) } })}
                  />
                </View>
                <View style={styles.action}>
                  <Button
                    title="По-другому"
                    variant="secondary"
                    onPress={() => router.push({ pathname: '/project/idea', params: { i: String(i), chat: '1' } })}
                  />
                </View>
              </View>
            </ProjectIdeaCard>
          ))}
        </>
      ) : null}

      <Pressable accessibilityRole="button" style={styles.demo} onPress={loadDemo} disabled={createProject.isPending}>
        <Text style={styles.demoText}>{createProject.isPending ? 'Загружаем…' : 'Загрузить демо-проект'}</Text>
      </Pressable>
      {createProject.error ? <Text style={styles.error}>{createProject.error.message}</Text> : null}
    </>
  );
}

// ---------- the project: weeks ----------

const STATUS: Record<ProjectWeek['status'], { label: string; icon: keyof typeof Feather.glyphMap; color: string }> = {
  todo: { label: 'Впереди', icon: 'circle', color: colors.textMuted },
  submitted: { label: 'На проверке', icon: 'clock', color: colors.primary },
  needs_work: { label: 'Нужно доработать', icon: 'edit-3', color: '#E5793B' },
  accepted: { label: 'Принято', icon: 'check-circle', color: colors.success },
};

function ProjectView({ project }: { project: PersonalProject }) {
  const weeks = project.project_weeks;
  const accepted = weeks.filter((w) => w.status === 'accepted').length;
  const current = currentWeek(weeks);
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteProject();

  return (
    <>
      <Card style={styles.projectCard}>
        <Text style={styles.eyebrow}>{project.status === 'done' ? 'ПРОЕКТ ЗАВЕРШЁН' : 'ТВОЙ ПРОЕКТ'}</Text>
        <Text style={styles.projectTitle}>{project.idea.title}</Text>
        <Text style={styles.projectResult}>Цель: {project.idea.result}</Text>
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${(accepted / Math.max(weeks.length, 1)) * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>
          Принято {accepted} из {weeksLabel(weeks.length)}
        </Text>
      </Card>

      {project.status === 'done' ? <Completion project={project} /> : null}

      {weeks.map((w) => {
        const s = STATUS[w.status];
        const isCurrent = w.id === current?.id;
        return (
          <Pressable
            key={w.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/project/week', params: { week: String(w.week) } })}>
            <Card style={isCurrent && styles.currentWeek}>
              <View style={styles.weekTop}>
                <Text style={styles.weekTitle}>Неделя {w.week}</Text>
                <View style={styles.status}>
                  <Feather name={s.icon} size={15} color={s.color} />
                  <Text style={[styles.statusText, { color: s.color }]}>{s.label}</Text>
                </View>
              </View>
              <Text style={styles.task} numberOfLines={isCurrent ? undefined : 2}>
                {w.task}
              </Text>
              {isCurrent ? (
                <>
                  <Text style={styles.label}>Что сдать</Text>
                  <Text style={styles.task}>{w.deliverable}</Text>
                  {w.tip ? (
                    <>
                      <Text style={styles.label}>Как начать</Text>
                      <Text style={styles.task}>{w.tip}</Text>
                    </>
                  ) : null}
                  <Button
                    title={w.status === 'needs_work' ? 'Доработать отчёт' : 'Сдать отчёт'}
                    icon="arrow-right"
                    onPress={() => router.push({ pathname: '/project/week', params: { week: String(w.week) } })}
                  />
                </>
              ) : null}
            </Card>
          </Pressable>
        );
      })}

      {confirming ? (
        <View style={styles.confirm}>
          <Text style={styles.muted}>Удалить этот проект и начать другой?</Text>
          <View style={styles.actions}>
            <Pressable style={styles.small} onPress={() => setConfirming(false)}>
              <Text style={styles.demoText}>Отмена</Text>
            </Pressable>
            <Pressable style={styles.small} onPress={() => remove.mutate(project.id)} disabled={remove.isPending}>
              <Text style={styles.error}>{remove.isPending ? 'Удаляем…' : 'Да, удалить'}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable accessibilityRole="button" style={styles.demo} onPress={() => setConfirming(true)}>
          <Text style={styles.demoText}>Начать другой проект</Text>
        </Pressable>
      )}
    </>
  );
}

// Shown when every week is accepted.
function Completion({ project }: { project: PersonalProject }) {
  const { data: events } = useEvents();
  const matching = (events ?? []).filter((e) => project.plan?.event_ids.includes(e.id));
  const idea = project.idea;
  const story =
    `Мой личный проект: ${sentence(idea.title)} Проблема: ${sentence(idea.problem)} ` +
    `Что я сделал(а): ${sentence(idea.actions)} Результат: ${sentence(idea.result)} Длился ${weeksLabel(idea.weeks)}.`;

  return (
    <>
      <Card style={styles.doneCard}>
        <Feather name="award" size={32} color={colors.dark} />
        <Text style={styles.doneTitle}>Проект готов!</Text>
        <Text style={styles.task}>
          Ты довел(а) проект до конца: {weeksLabel(idea.weeks)} работы и результат, который можно показать.
        </Text>
        <Button
          title="Оформить для заявки"
          icon="message-circle"
          onPress={() => router.navigate({ pathname: '/reveal', params: { start: story } })}
        />
      </Card>
      {matching.length ? (
        <>
          <SectionHeading eyebrow="ПОДАЙ ПРОЕКТ" title="Подходящие конкурсы" />
          {matching.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  lead: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger },
  chipsWrap: { marginHorizontal: -spacing.xl },
  chips: { gap: 10, paddingHorizontal: spacing.xl, paddingVertical: 4 },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
  demo: { minHeight: minTouch, alignItems: 'center', justifyContent: 'center' },
  demoText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.textMuted },
  small: { minHeight: minTouch, minWidth: minTouch, justifyContent: 'center' },
  confirm: { alignItems: 'center', gap: spacing.xs },
  projectCard: { backgroundColor: colors.dark },
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 1, color: colors.accent },
  projectTitle: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 26, color: colors.white },
  projectResult: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: '#C9CBD6' },
  track: { height: 10, borderRadius: 5, backgroundColor: '#2A2D3A', overflow: 'hidden' },
  progress: { height: '100%', backgroundColor: colors.accent },
  progressText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.white },
  currentWeek: { backgroundColor: '#FFF4E0' },
  weekTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  weekTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.text },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusText: { fontFamily: fonts.bodySemiBold, fontSize: 12 },
  task: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  doneTitle: { fontFamily: fonts.heading, fontSize: 21, color: colors.text },
  doneCard: { alignItems: 'flex-start', backgroundColor: '#E6F6F1' },
});
