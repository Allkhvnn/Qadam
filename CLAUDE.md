# Qadam — мобильное приложение (MVP)

Ты помогаешь одному разработчику сделать MVP мобильного приложения Qadam к 14 декабря 2026 (Technopark EXPO).
Разработчик раньше делал только сайты, мобильные приложения — впервые. Объясняй коротко, что делаешь и почему,
и после каждого шага говори, как проверить результат на телефоне.

## Что такое Qadam

Приложение для школьников 9–11 классов Казахстана, которые хотят поступить в вузы США и Европы.
Школьникам говорят «участвуй во внеклассных активностях», но не говорят, где и что ценится.
Qadam решает это двумя главными функциями:

1. **Лента актуальных ценных мероприятий** (олимпиады, хакатоны, международное волонтёрство, летние программы)
   с рейтингом «ценность для вузов» и записью прямо в приложении.
2. **Проверка ценности активности**: школьник описывает активность, ИИ раскладывает её по 5 критериям,
   приложение показывает оценку из 10 и советы, как её усилить.

Дополнительно: журнал активностей, цели до 11 класса с прогрессом, описание активности для Common App (до 150 символов).

## Стек (не менять без запроса)

| Часть | Выбор |
|---|---|
| Приложение | Expo (последний стабильный SDK), React Native, **TypeScript** |
| Навигация | **Expo Router** (файловая маршрутизация, нижние вкладки) |
| Стили | `StyleSheet` + единый файл темы `src/theme.ts` (без NativeWind и UI-библиотек) |
| Шрифты | `@expo-google-fonts/inter`, `@expo-google-fonts/manrope` через `expo-font` |
| Иконки | `@expo/vector-icons` (Feather) |
| Данные и запросы | `@supabase/supabase-js` + `@tanstack/react-query` |
| Хранение сессии | `@react-native-async-storage/async-storage` |
| Бэкенд | **Supabase** (бесплатный тариф): Auth, Postgres с RLS, Edge Functions (Deno) |
| ИИ | LLM API с бесплатным тарифом, вызывается **только из Edge Function**; ключ хранится в Supabase secrets, никогда в приложении |
| Сборка для стенда | Expo Go для разработки, **EAS Build** (профиль `preview`) → Android APK |

Публикация в App Store / Google Play, оплата, push-уведомления, чат с ИИ — **не входят в MVP**.

## Структура проекта

```
qadam/
  app/
    _layout.tsx              # провайдеры: шрифты, react-query, сессия
    (auth)/sign-in.tsx       # вход по коду на почту
    onboarding.tsx           # 3 вопроса: класс, цель (США/Европа/Азия), интересы
    (tabs)/
      _layout.tsx            # 4 вкладки: Путь, Возможности, Журнал, Ментор
      index.tsx              # Главная: сила профиля + 4 цели с прогрессом
      opportunities/index.tsx    # лента мероприятий + фильтр по категории
      opportunities/[id].tsx     # карточка мероприятия + «Записаться через Qadam»
      journal/index.tsx          # список активностей + итог часов
      journal/new.tsx            # форма новой активности
      mentor.tsx                 # описание для Common App по активности из журнала
    value-check.tsx          # проверка ценности активности (полукруг 0–10, 4 критерия, советы)
  src/
    theme.ts                 # цвета, отступы, радиусы, шрифты
    lib/supabase.ts          # клиент Supabase
    lib/queries.ts           # хуки react-query
    lib/goals.ts             # шаблоны целей и расчёт прогресса из журнала
    components/              # Card, ValueBars, ProgressBar, Pill, Button, ScoreGauge
    types.ts
  supabase/
    migrations/0001_init.sql
    seed.sql                 # 30–50 мероприятий
    functions/score-activity/index.ts
    functions/describe-activity/index.ts
```

## Дизайн (взять из готового прототипа)

Источник: папка `design/` (Figma Make), итоговый стиль — блок «visual direction 02» в `design/src/index.css`.

- Фон `#F7F7FB`, карточки `#FCFCFE`, тёмный `#12141C`, основной синий `#2B3FE0`, жёлтый акцент `#FFB547`.
- Чёрные контуры 1.5–2 px и жёсткие тени без размытия (`outlines` в `src/theme.ts`).
- Категории: волонтёрство `#FF6B8A`, олимпиады `#FFB547`, хакатоны `#2B3FE0`, лето `#0E9F7E`, стажировки и исследования `#7B5CF0`.
- Заголовки Manrope 700–800, текст Inter 400/600. Радиусы карточек 19–24, кнопок 16.
- Нижнее меню — светлая «плавающая» плашка с чёрным контуром, активная вкладка тёмная с подписью.
- Цифры из макета не копировать: показывать только реальные данные пользователя.
- Шкала ценности — 5 столбиков растущей высоты. Минимальная зона нажатия 44×44.

## База данных (Supabase, `0001_init.sql`)

```sql
create type event_category as enum ('olympiad','hackathon','volunteering','summer','research','internship');
create type event_level as enum ('school','city','national','international');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text, grade int check (grade between 7 and 12),
  target text check (target in ('usa','europe','asia','unknown')),
  interests text[] default '{}', parent_consent boolean default false,
  created_at timestamptz default now()
);

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null, organizer text not null, description text,
  category event_category not null, level event_level not null,
  participation text[] default '{}',      -- 'participant','volunteer','organizer'
  city text, is_online boolean default false, grades int[] default '{9,10,11}',
  deadline date, event_date date, date_tbd boolean default false,
  registration_url text not null,
  value int not null check (value between 1 and 5),
  highlights text[] default '{}',         -- 'Свой проект','Награда','Можно волонтёром'
  is_featured boolean default false, verified_at date not null,
  created_at timestamptz default now()
);

create table signups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  event_id uuid not null references events on delete cascade,
  status text default 'interested' check (status in ('interested','registered','attended')),
  created_at timestamptz default now(), unique (user_id, event_id)
);

create table activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  event_id uuid references events,
  title text not null, category event_category, role text,
  hours_per_week numeric, weeks int, result text,
  score jsonb,                 -- ответ score-activity
  total int check (total between 0 and 10),
  common_app_text text check (char_length(common_app_text) <= 150),
  created_at timestamptz default now()
);

create table score_cache (
  input_hash text primary key, result jsonb not null, created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table events enable row level security;
alter table signups enable row level security;
alter table activities enable row level security;

create policy "events readable by all signed-in" on events for select to authenticated using (true);
create policy "own profile" on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own signups" on signups for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own activities" on activities for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- score_cache: без политик, доступ только из Edge Functions через service role
```

Мероприятия вносятся вручную через Supabase Table Editor или `seed.sql`. В ленте показывать только
мероприятия с `deadline >= today` или `date_tbd = true`, сортировка: `is_featured`, затем `value` по убыванию, затем дедлайн.

## Рейтинг ценности (Edge Function `score-activity`)

Вход: `{ title, role, hours_per_week, weeks, result, description }`.
LLM получает текст и возвращает **только JSON** по схеме, итог считает код, а не модель:

```json
{
  "level": 0, "role": 0, "duration": 0, "result": 0, "selectivity": 0,
  "reasons": { "level": "Школьный", "role": "Помощник", "duration": "1 день", "result": "Не измерим", "selectivity": "Свободный вход" },
  "tips": [ { "title": "Волонтёр на Infomatrix Asia", "why": "Международный уровень" } ]
}
```

| Критерий | 0 | 1 | 2 |
|---|---|---|---|
| level | школьный / городской | национальный | международный |
| role | помощник, зритель | участник со своей задачей | организатор, основатель, лидер |
| duration | разово | до 3 месяцев | регулярно 6+ месяцев |
| result | не измерим | есть цифра | награда или заметный результат |
| selectivity | свободный вход | нужна заявка | конкурсный отбор |

`total = level + role + duration + result + selectivity` (0–10). Валидировать JSON (каждое значение 0–2),
при ошибке — один повтор, затем понятная ошибка. Кэшировать по хэшу входа в `score_cache`.
Советы (`tips`) по возможности ссылаться на реальные мероприятия из таблицы `events` (передать в промпт 10 лучших по `value`).

## Симулятор «а что, если» (главная изюминка для стенда)

На экране «Проверка ценности» под оценкой — 5 строк, по одной на критерий, каждая с переключателем из трёх
вариантов (0 / 1 / 2) и подписью варианта из таблицы критериев. Изначально выбраны значения от ИИ.
Когда пользователь меняет вариант, итог и полукруг пересчитываются мгновенно на клиенте, без запроса к ИИ,
а рядом показывается разница: «Роль: организатор → +2». Кнопка «Сбросить» возвращает оценку ИИ.

## Описание для Common App (Edge Function `describe-activity`)

Вход: активность из журнала. Выход: одно описание на английском, **не длиннее 150 символов**, с глаголами действия
и цифрами из журнала. Не выдумывать цифры, которых нет во входе. Проверять длину в коде; если длиннее — попросить сократить.

## Цели на главной (`src/lib/goals.ts`)

Шаблоны целей, прогресс считается из `activities`:
- 25 часов волонтёрства (сумма `hours_per_week * weeks` по category = volunteering)
- Личный проект (есть активность category = research или role = основатель)
- Спортивное или творческое достижение (есть активность с result)
- Роль лидера (есть активность с role = организатор / лидер)

«Сила профиля» = среднее `total` по активностям × 10, плюс разбивка по критериям из `score`.

## Как работать (правила для Claude Code)

1. Срок жёсткий: разработка началась 4 декабря, рабочая версия нужна 11 декабря. Делай по одному этапу за раз, в этом порядке
   (этапы со звёздочкой вырезаются первыми, если не успеваем):
   1) каркас: Expo Router, 4 вкладки, тема, шрифты;
   2) Supabase: клиент, миграция, seed; вход — анонимная сессия Supabase (вход по почте — этап со звёздочкой);
   3) лента мероприятий + карточка + запись (signups);
   4) Edge Function `score-activity` + экран «Проверка ценности» + симулятор «а что, если» (см. ниже);
   5) журнал: список + форма, сохранение оценки из «Проверки ценности» в журнал;
   6)* главная с целями; 7)* `describe-activity` + экран Ментор; 8)* онбординг и вход по почте;
   9) EAS Build → APK (сделать пробную сборку уже после этапа 3, чтобы не узнать о проблемах в последний день).
2. После каждого этапа: приложение запускается (`npx expo start`), нет ошибок TypeScript, коротко скажи, что проверить в Expo Go.
3. Не добавляй функции, библиотеки и экраны сверх этого документа без вопроса.
4. Никаких секретов в коде приложения: в клиенте только `EXPO_PUBLIC_SUPABASE_URL` и `EXPO_PUBLIC_SUPABASE_ANON_KEY` из `.env`.
5. Тексты интерфейса на русском. Код, имена переменных и комментарии — на английском.
6. Пользователи — несовершеннолетние: собирай минимум данных (имя, почта, класс), в онбординге галочка согласия родителя.
