import { Text } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { fonts } from '@/theme';

export default function PathScreen() {
  return (
    <Screen title="Путь" subtitle="Сила профиля и цели до 11 класса">
      <Card>
        <Text style={{ fontFamily: fonts.bodySemiBold }}>Скоро здесь появится контент</Text>
      </Card>
    </Screen>
  );
}
