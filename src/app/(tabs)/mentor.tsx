import { Text } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { fonts } from '@/theme';

export default function MentorScreen() {
  return (
    <Screen title="Ментор" subtitle="Описание активности для Common App">
      <Card>
        <Text style={{ fontFamily: fonts.bodySemiBold }}>Скоро здесь появится контент</Text>
      </Card>
    </Screen>
  );
}
