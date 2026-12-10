import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { weeksLabel } from '@/lib/project';
import { useProject } from '@/lib/queries';
import { colors, fonts, spacing } from '@/theme';

// Home screen entry to "Личный проект": progress if there is one, an invitation otherwise.
export function ProjectEntry() {
  const { data: project } = useProject();
  const weeks = project?.project_weeks ?? [];
  const accepted = weeks.filter((w) => w.status === 'accepted').length;

  return (
    <Pressable accessibilityRole="button" onPress={() => router.navigate('/project')}>
      <Card style={styles.card}>
        <View style={styles.top}>
          <Text style={styles.eyebrow}>ЛИЧНЫЙ ПРОЕКТ</Text>
          <Feather name="arrow-right" size={18} color={colors.white} />
        </View>
        <Text style={styles.title}>{project ? project.idea.title : 'Придумай свой проект с ИИ-наставником'}</Text>
        <Text style={styles.text}>
          {project
            ? project.status === 'done'
              ? 'Проект завершён — оформи его для заявки'
              : `Принято ${accepted} из ${weeksLabel(weeks.length)}`
            : '3 идеи под твой город и интересы, план по неделям и проверка отчётов'}
        </Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, gap: spacing.sm },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 1, color: colors.accent },
  title: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 24, color: colors.white },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: '#DCE0FF' },
});
