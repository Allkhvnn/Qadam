import Feather from '@expo/vector-icons/Feather';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Share, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { Screen } from '@/components/Screen';
import { categoryIcons } from '@/lib/format';
import { useActivities, useDescribeActivity } from '@/lib/queries';
import { colors, fonts, radius, spacing } from '@/theme';

const MAX_LENGTH = 150; // Common App limit

export default function MentorScreen() {
  const focused = useIsFocused();
  const { data, isLoading, error, refetch } = useActivities();
  const describe = useDescribeActivity();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activities = data ?? [];
  const selected = activities.find((a) => a.id === selectedId) ?? activities[0];
  const text = selected?.common_app_text;

  return (
    <Screen background={colors.primary}>
      {focused ? <StatusBar style="light" /> : null}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Feather name="zap" size={22} color={colors.dark} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.title}>Qadam Ментор</Text>
          <Text style={styles.subtitle}>Описания для Common App</Text>
        </View>
      </View>
      {isLoading ? (
        <ActivityIndicator color={colors.white} />
      ) : error ? (
        <Card>
          <Text style={styles.body}>Не удалось загрузить журнал: {error.message}</Text>
          <Button title="Повторить" variant="secondary" onPress={() => refetch()} />
        </Card>
      ) : !selected ? (
        <Card>
          <Text style={styles.cardTitle}>Сначала добавь активность</Text>
          <Text style={styles.body}>
            Ментор превратит её в описание на английском до {MAX_LENGTH} символов.
          </Text>
          <Button title="Добавить активность" icon="plus" onPress={() => router.push('/journal/new')} />
        </Card>
      ) : (
        <>
          <Text style={styles.label}>Выбери активность из журнала</Text>
          <View style={styles.pills}>
            {activities.map((a) => (
              <Pill
                key={a.id}
                label={a.title}
                icon={a.category ? categoryIcons[a.category] : 'star'}
                active={a.id === selected.id}
                onPress={() => {
                  if (describe.isPending) return;
                  describe.reset();
                  setSelectedId(a.id);
                }}
              />
            ))}
          </View>
          <Card>
            <Text style={styles.eyebrow}>COMMON APP · ACTIVITY</Text>
            <Text style={styles.cardTitle}>{selected.title}</Text>
            {text ? (
              <>
                <Text style={styles.result} selectable>
                  {text}
                </Text>
                <Text style={styles.counter}>
                  {text.length} / {MAX_LENGTH} символов
                </Text>
                <Text style={styles.hint}>Проверь, что всё правда, прежде чем вставлять в заявку.</Text>
              </>
            ) : (
              <Text style={styles.body}>
                Ментор напишет описание на английском до {MAX_LENGTH} символов. Чем подробнее роль и
                результат в журнале, тем оно сильнее.
              </Text>
            )}
            {describe.error ? <Text style={styles.error}>{describe.error.message}</Text> : null}
            {text ? (
              <Button
                title="Скопировать или отправить"
                icon="share-2"
                onPress={() => {
                  Share.share({ message: text }).catch(() => {});
                }}
              />
            ) : null}
            <Button
              title={text ? 'Другой вариант' : 'Написать описание'}
              variant={text ? 'secondary' : 'accent'}
              icon={text ? 'refresh-cw' : 'edit-3'}
              loading={describe.isPending}
              onPress={() => describe.mutate(selected)}
            />
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.lg,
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
  eyebrow: { fontFamily: fonts.heading, fontSize: 11, letterSpacing: 0.8, color: colors.primary },
  cardTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.text },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.white },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  result: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.segment,
    padding: spacing.md,
  },
  counter: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.success },
  hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  error: { fontFamily: fonts.body, fontSize: 14, color: colors.danger },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text },
});
