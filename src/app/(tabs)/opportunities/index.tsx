import { Text } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { fonts } from '@/theme';

export default function OpportunitiesScreen() {
  return (
    <Screen title="Возможности" subtitle="Олимпиады, хакатоны, волонтёрство и летние программы">
      <Card>
        <Text style={{ fontFamily: fonts.bodySemiBold }}>Скоро здесь появится контент</Text>
      </Card>
    </Screen>
  );
}
