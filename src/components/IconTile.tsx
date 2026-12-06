import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

export type IconName = ComponentProps<typeof Feather>['name'];

export function IconTile({ name, color, size = 46 }: { name: IconName; color: string; size?: number }) {
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderColor: color, backgroundColor: `${color}18` },
      ]}>
      <Feather name={name} size={size * 0.45} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderWidth: 1.5, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
