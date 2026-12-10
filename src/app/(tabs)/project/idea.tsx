import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DangerCard } from '@/components/DangerCard';
import { Field } from '@/components/Field';
import { ProjectIdeaCard } from '@/components/ProjectIdeaCard';
import { Screen } from '@/components/Screen';
import { DRAFT_KEY, type ProjectDraft } from '@/lib/project';
import { isDanger, useCreateProject, useEvents, useProfile, useProjectAI } from '@/lib/queries';
import { colors, fonts, spacing } from '@/theme';
import type { ProjectIdea } from '@/types';

type Message = { role: 'user' | 'assistant'; content: string };
type RefineReply = { type: 'question'; text: string } | ({ type: 'idea' } & ProjectIdea);
type PlanReply = { weeks: { week: number; task: string; deliverable: string; tip: string }[]; event_ids: string[] };

// The chosen idea: either straight to the card with done criteria ("Выбрать"),
// or a short chat first ("По-другому"). "Согласовать" builds the weekly plan and saves the project.
export default function IdeaScreen() {
  const { i, chat } = useLocalSearchParams<{ i: string; chat?: string }>();
  const queryClient = useQueryClient();
  const draft = queryClient.getQueryData<ProjectDraft>(DRAFT_KEY);
  const original = draft?.ideas[Number(i)];
  const { data: profile } = useProfile();
  const { data: events } = useEvents();
  const refine = useProjectAI<RefineReply>();
  const plan = useProjectAI<PlanReply>();
  const createProject = useCreateProject();

  const [messages, setMessages] = useState<Message[]>([]);
  const [card, setCard] = useState<ProjectIdea | null>(null);
  const [question, setQuestion] = useState<string | null>(chat ? 'Что хочешь поменять в этой идее?' : null);
  const [danger, setDanger] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const started = useRef(false);

  const ask = (dialog: Message[], finalize: boolean) =>
    refine.mutate(
      { action: 'refine', idea: card ?? original, messages: dialog, finalize },
      {
        onSuccess: (reply) => {
          if (isDanger(reply)) return setDanger(reply.text);
          if (reply.type === 'question') {
            setQuestion(reply.text);
            setMessages([...dialog, { role: 'assistant', content: reply.text }]);
          } else {
            const { type: _type, ...idea } = reply;
            setCard(idea);
            setQuestion(null);
          }
        },
      },
    );

  // "Выбрать": the card with done criteria right away.
  useEffect(() => {
    if (!chat && original && !started.current) {
      started.current = true;
      ask([], true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = () => {
    const text = draftText.trim();
    if (!text) return;
    const dialog: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(dialog);
    setDraftText('');
    ask(dialog, false);
  };

  const agree = () => {
    if (!card) return;
    plan.mutate(
      {
        action: 'plan',
        idea: card,
        hours: profile?.survey?.hours,
        events: (events ?? [])
          .filter((e) => ['competition', 'research', 'hackathon', 'program'].includes(e.category))
          .map(({ id, title, category }) => ({ id, title, category })),
      },
      {
        onSuccess: (reply) => {
          if (isDanger(reply)) return setDanger(reply.text);
          createProject.mutate(
            {
              idea: card,
              interview: { survey: profile?.survey ?? null, wishes: draft?.wishes ?? [] },
              event_ids: reply.event_ids,
              weeks: reply.weeks,
            },
            {
              onSuccess: () => {
                queryClient.removeQueries({ queryKey: DRAFT_KEY });
                router.dismissTo('/project');
              },
            },
          );
        },
      },
    );
  };

  if (!original) {
    return (
      <Screen>
        <BackButton fallback="/project" />
        <Text style={styles.muted}>Идея не найдена. Вернись и подбери проект заново.</Text>
      </Screen>
    );
  }

  const busy = refine.isPending || plan.isPending || createProject.isPending;
  const error = refine.error ?? plan.error ?? createProject.error;

  return (
    <Screen>
      <BackButton fallback="/project" />
      {danger ? <DangerCard text={danger} /> : null}

      <ProjectIdeaCard idea={card ?? original} />

      {messages.filter((m) => m.role === 'user').map((m, n) => (
        <View key={n} style={styles.bubble}>
          <Text style={styles.bubbleText}>{m.content}</Text>
        </View>
      ))}

      {refine.isPending ? (
        <View style={styles.wait}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.muted}>Наставник думает…</Text>
        </View>
      ) : null}
      {plan.isPending || createProject.isPending ? (
        <View style={styles.wait}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.muted}>Разбиваю проект на недели…</Text>
        </View>
      ) : null}

      {error ? (
        <Card>
          <Text style={styles.error}>{error.message}</Text>
          <Button
            title="Повторить"
            variant="secondary"
            onPress={() => (card ? agree() : ask(messages, !chat))}
          />
        </Card>
      ) : null}

      {question && !busy && !danger ? (
        <Card>
          <Text style={styles.question}>{question}</Text>
          <Field
            label="Твой ответ"
            value={draftText}
            onChangeText={setDraftText}
            placeholder="Например: хочу проще и про животных"
            multiline
            maxLength={500}
          />
          <Button title="Отправить" icon="send" disabled={!draftText.trim()} onPress={send} />
        </Card>
      ) : null}

      {card && !busy && !danger ? (
        <>
          <Button title="Согласовать проект" icon="check" variant="accent" onPress={agree} />
          <Button
            title="Изменить ещё"
            variant="secondary"
            onPress={() => setQuestion('Что ещё поменять?')}
          />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger },
  wait: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, justifyContent: 'center' },
  question: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 23, color: colors.text },
  bubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  bubbleText: { fontFamily: fonts.body, fontSize: 15, color: colors.white },
});
