import Feather from '@expo/vector-icons/Feather';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { colors, fonts, spacing } from '@/theme';

// Stage 7 will add the Common App description generator here.
export default function MentorScreen() {
  const focused = useIsFocused();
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
      <Card>
        <Text style={styles.eyebrow}>COMMON APP · ACTIVITY</Text>
        <Text style={styles.cardTitle}>Скоро здесь</Text>
        <Text style={styles.body}>
          Ментор превратит активность из журнала в описание на английском до 150 символов.
        </Text>
      </Card>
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
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text },
});
