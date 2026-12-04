import { Text } from 'react-native';

import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { fonts } from '@/theme';

export default function JournalScreen() {
  return (
    <Screen title="Журнал" subtitle="Твои активности и часы">
      <Card>
        <Text style={{ fontFamily: fonts.bodySemiBold }}>Скоро здесь появится контент</Text>
      </Card>
    </Screen>
  );
}
