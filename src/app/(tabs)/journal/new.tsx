import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityFields } from '@/components/ActivityFields';
import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EMPTY_FORM, formError, formToActivity } from '@/lib/activityForm';
import { useSaveActivity } from '@/lib/queries';
import { colors, fonts, spacing, tabBarSpace } from '@/theme';

export default function NewActivityScreen() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [invalid, setInvalid] = useState<string | null>(null);
  const save = useSaveActivity();
  const message = invalid ?? (save.error ? `Не удалось сохранить: ${save.error.message}` : null);

  const submit = () => {
    Keyboard.dismiss();
    const problem = formError(form);
    setInvalid(problem);
    if (problem) return;
    save.mutate({ activity: formToActivity(form) }, { onSuccess: () => router.dismissTo('/journal') });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton fallback="/journal" />
          <Text style={styles.title}>Новая активность</Text>
          <Card style={styles.form}>
            <ActivityFields form={form} onChange={setForm} />
          </Card>
          {message ? <Text style={styles.error}>{message}</Text> : null}
          <Button
            title="Сохранить"
            onPress={submit}
            loading={save.isPending}
            disabled={!form.title.trim()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.xl, paddingBottom: tabBarSpace, gap: spacing.md },
  title: { fontFamily: fonts.heading, fontSize: 30, letterSpacing: -1.2, color: colors.text },
  form: { gap: spacing.lg },
  error: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.danger, textAlign: 'center' },
});
