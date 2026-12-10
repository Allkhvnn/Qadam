import Feather from '@expo/vector-icons/Feather';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { StoryCard } from '@/components/StoryCard';
import { useReveal, useSaveActivity } from '@/lib/queries';
import { useKeyboardOpen } from '@/lib/useKeyboardOpen';
import { colors, fonts, minTouch, outlines, spacing } from '@/theme';
import type { ChatMessage } from '@/types';

const STARTERS = ['Помогаю родителям в магазине', 'Смотрю за младшими', 'Играю в футбол', 'Веду страницу класса'];
const TAB_BAR_HEIGHT = 78; // bar with its shadow

export default function RevealScreen() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [refining, setRefining] = useState(false);
  const reveal = useReveal();
  const save = useSaveActivity();

  const last = messages[messages.length - 1];
  const reply = last?.role === 'assistant' ? last.reply : null;
  const story = reply?.type === 'story' ? reply : null;
  const suggestions = !last ? STARTERS : reply?.type === 'question' ? reply.suggestions : [];
  const canType = !reveal.isPending && !reveal.error && (!story || refining);

  const ask = (dialog: ChatMessage[]) =>
    reveal.mutate(dialog, {
      onSuccess: (answer) => setMessages([...dialog, { role: 'assistant', reply: answer }]),
    });

  const send = (value: string) => {
    const text = value.trim();
    if (!text || !canType) return;
    const dialog: ChatMessage[] = [...messages, { role: 'user', text }];
    setMessages(dialog);
    setDraft('');
    setRefining(false);
    ask(dialog);
  };

  // "Оформить для заявки" from a finished project: start a new dialog with its summary.
  const { start } = useLocalSearchParams<{ start?: string }>();
  useEffect(() => {
    if (!start) return;
    // Next tick: the params arrive with navigation, the chat is reset as if "Начать заново" was pressed.
    const timer = setTimeout(() => {
      const dialog: ChatMessage[] = [{ role: 'user', text: start }];
      setMessages(dialog);
      setDraft('');
      setRefining(false);
      reveal.reset();
      save.reset();
      ask(dialog);
      router.setParams({ start: undefined });
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  const startOver = () => {
    setMessages([]);
    setDraft('');
    setRefining(false);
    reveal.reset();
    save.reset();
  };

  const saveStory = () => {
    if (!story) return;
    const { type: _type, ...activity } = story;
    setRefining(false);
    save.mutate(activity);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {focused ? <StatusBar style="light" /> : null}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Feather name="zap" size={22} color={colors.dark} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.title}>Раскрой активность</Text>
            <Text style={styles.subtitle}>Любой опыт ценен</Text>
          </View>
          {messages.length ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Начать заново"
              disabled={reveal.isPending || save.isPending}
              onPress={startOver}
              style={styles.restart}>
              <Feather name="rotate-ccw" size={20} color={colors.white} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[
            styles.chat,
            !canType && { paddingBottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, spacing.lg) + spacing.lg },
          ]}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (messages.length) scrollRef.current?.scrollToEnd();
          }}
          onLayout={() => {
            if (messages.length) scrollRef.current?.scrollToEnd();
          }}>
          <Bubble
            text={
              'Расскажи, чем занимаешься вне уроков: кружок, спорт, подработка, помощь дома. ' +
              'Я задам пару вопросов и соберу твою историю для Common App.'
            }
          />
          {!messages.length ? (
            <Text style={styles.hint}>
              Ответы отправляются ИИ-сервису. Не пиши имена, телефоны и адреса.
            </Text>
          ) : null}

          {messages.map((m, i) =>
            m.role === 'user' ? (
              <Bubble key={i} text={m.text} mine />
            ) : m.reply.type === 'question' ? (
              <Bubble key={i} text={m.reply.text} />
            ) : (
              <StoryCard key={i} story={m.reply} />
            ),
          )}

          {reveal.isPending ? (
            <ActivityIndicator color={colors.white} style={styles.loader} accessibilityLabel="ИИ думает" />
          ) : null}
          {reveal.error ? (
            <>
              <Bubble text={reveal.error.message} />
              <Button title="Повторить" variant="accent" icon="refresh-cw" onPress={() => ask(messages)} />
            </>
          ) : null}

          {canType && suggestions.length ? (
            <View style={styles.suggestions}>
              {suggestions.map((s) => (
                <Pill key={s} label={s} onPress={() => send(s)} />
              ))}
            </View>
          ) : null}

          {refining ? <Bubble text="Что добавить или исправить?" /> : null}
          {story && !refining ? (
            save.isSuccess ? (
              <>
                <Text style={styles.saved}>✓ Сохранено в портфолио</Text>
                <Button
                  title="Открыть журнал"
                  variant="accent"
                  icon="book-open"
                  onPress={() => {
                    startOver();
                    router.navigate('/journal');
                  }}
                />
                <Button title="Раскрыть другую активность" variant="secondary" onPress={startOver} />
              </>
            ) : (
              <>
                {save.error ? <Bubble text={`Не удалось сохранить: ${save.error.message}`} /> : null}
                <Button
                  title="В портфолио"
                  variant="accent"
                  icon="bookmark"
                  loading={save.isPending}
                  onPress={saveStory}
                />
                <Button
                  title="Уточнить"
                  variant="secondary"
                  icon="edit-3"
                  disabled={save.isPending}
                  onPress={() => setRefining(true)}
                />
              </>
            )
          ) : null}
        </ScrollView>

        {canType ? (
          <View
            style={[
              styles.inputRow,
              {
                paddingBottom: keyboardOpen
                  ? spacing.md
                  : TAB_BAR_HEIGHT + Math.max(insets.bottom, spacing.lg) + spacing.sm,
              },
            ]}>
            <TextInput
              accessibilityLabel="Твой ответ"
              placeholder={messages.length ? 'Или напиши свой ответ' : 'Чем ты занимаешься?'}
              placeholderTextColor="#6F7280"
              value={draft}
              onChangeText={setDraft}
              maxLength={1000}
              multiline
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Отправить"
              disabled={!draft.trim()}
              onPress={() => send(draft)}
              style={[styles.send, !draft.trim() && styles.sendDisabled]}>
              <Feather name="arrow-up" size={22} color={colors.dark} />
            </Pressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Bubble({ text, mine }: { text: string; mine?: boolean }) {
  return (
    <View style={[styles.bubble, mine && styles.mine]}>
      <Text style={styles.bubbleText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF40',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: colors.white,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.heading, fontSize: 20, color: colors.white },
  subtitle: { fontFamily: fonts.body, fontSize: 13, color: '#DCE0FF' },
  restart: { width: minTouch, height: minTouch, alignItems: 'center', justifyContent: 'center' },
  chat: { padding: spacing.xl, gap: spacing.md },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '86%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.card,
    ...outlines.small,
  },
  mine: {
    alignSelf: 'flex-end',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
    backgroundColor: colors.accent,
  },
  bubbleText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text },
  hint: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: '#DCE0FF' },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  loader: { alignSelf: 'flex-start', margin: spacing.sm },
  saved: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.white, textAlign: 'center' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.card,
    ...outlines.small,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    ...outlines.small,
  },
  sendDisabled: { opacity: 0.5 },
});
