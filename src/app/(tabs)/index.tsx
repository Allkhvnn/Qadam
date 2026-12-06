import { router } from 'expo-router';
import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { useEventsCount } from '@/lib/queries';
import { colors, fonts } from '@/theme';

export default function PathScreen() {
  const { data: count, isLoading, error } = useEventsCount();

  // TEMP (stage 2): connection check, remove when the real home screen is built.
  const status = isLoading
    ? 'Загружаем мероприятия…'
    : error
      ? `Ошибка базы: ${error.message}`
      : `Мероприятий в базе: ${count}`;

  return (
    <Screen title="Путь" subtitle="Сила профиля и цели до 11 класса">
      <Card>
        <Text style={{ fontFamily: fonts.bodySemiBold, color: error ? colors.danger : colors.text }}>
          {status}
        </Text>
      </Card>
      <Button title="Проверить ценность активности" onPress={() => router.push('/value-check')} />
    </Screen>
  );
}
