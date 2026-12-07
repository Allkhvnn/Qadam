import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

const MAX_LENGTH = 150; // Common App limit

export function CommonAppText({ text }: { text: string }) {
  return (
    <View style={styles.box}>
      <View style={styles.top}>
        <Text style={styles.label}>COMMON APP</Text>
        <Text style={styles.label}>
          {text.length} / {MAX_LENGTH}
        </Text>
      </View>
      <Text style={styles.text} selectable>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6, padding: spacing.md, borderRadius: radius.segment, backgroundColor: colors.yellowSoft },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 11, letterSpacing: 0.6, color: colors.textMuted },
  text: { fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 21, color: colors.text },
});
