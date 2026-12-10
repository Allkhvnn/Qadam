# Qadam — мобильное приложение (MVP)

Ты помогаешь одному разработчику сделать MVP мобильного приложения Qadam к 14 декабря 2026 (Technopark EXPO).
Разработчик раньше делал только сайты, мобильные приложения — впервые. Объясняй коротко, что делаешь и почему,
и после каждого шага говори, как проверить результат на телефоне.

## Что такое Qadam

Приложение для школьников 9–11 классов Казахстана, которые хотят поступить в вузы США и Европы.
Школьникам говорят «участвуй во внеклассных активностях», но не говорят, где и что ценится.
Qadam решает это двумя главными функциями:

1. **Лента актуальных мероприятий** (олимпиады, хакатоны, международное волонтёрство, летние программы)
   с понятными фактами (уровень, формат участия, есть ли отбор, дедлайн) и записью прямо в приложении.
2. **«Раскрой активность»** — ИИ-помощник. Школьник описывает любой опыт, даже помощь семье или подработку.
   ИИ задаёт 2–4 уточняющих вопроса, как опытный college counselor, и превращает ответы в историю:
   какие качества увидит приёмная комиссия и готовое описание для Common App. **Никаких оценок и баллов**:
   стандартов оценки активностей нет, и любой опыт может быть ценным, если его правильно раскрыть.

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
      _layout.tsx            # 4 вкладки: Путь, Возможности, Журнал, Раскрой
      index.tsx              # Главная: карта профиля + 4 цели с прогрессом
      opportunities/index.tsx    # лента мероприятий + фильтр по категории
      opportunities/[id].tsx     # карточка мероприятия + «Записаться через Qadam»
      journal/index.tsx          # список активностей + итог часов
      journal/new.tsx            # форма новой активности
      reveal.tsx                 # «Раскрой активность»: чат с ИИ → карточка «Твоя история»
  src/
    theme.ts                 # цвета, отступы, радиусы, шрифты
    lib/supabase.ts          # клиент Supabase
    lib/queries.ts           # хуки react-query
    lib/goals.ts             # шаблоны целей и расчёт прогресса из журнала
    components/              # Card, Pill, Button, ProfileMap, StoryCard и др.
    types.ts
  supabase/
    migrations/0001_init.sql
    seed.sql                 # 30–50 мероприятий
    functions/reveal-activity/index.ts
```

## Дизайн (взять из готового прототипа)

Источник: папка `design/` (Figma Make), итоговый стиль — блок «visual direction 02» в `design/src/index.css`.

- Фон `#F7F7FB`, карточки `#FCFCFE`, тёмный `#12141C`, основной синий `#2B3FE0`, жёлтый акцент `#FFB547`.
- Чёрные контуры 1.5–2 px и жёсткие тени без размытия (`outlines` в `src/theme.ts`).
- Категории мероприятий: волонтёрство `#FF6B8A`, олимпиады `#FFB547`, хакатоны `#2B3FE0`, лето `#0E9F7E`, стажировки и исследования `#7B5CF0`, конкурсы `#FF7A45`, программы `#12A4D9`.
- Заголовки Manrope 700–800, текст Inter 400/600. Радиусы карточек 19–24, кнопок 16.
- Нижнее меню — светлая «плавающая» плашка с чёрным контуром, активная вкладка тёмная с подписью.
- Цифры из макета не копировать: показывать только реальные данные пользователя.
- Минимальная зона нажатия 44×44. Не показывать оценок, баллов и шкал «ценности» нигде в интерфейсе.

## База данных (Supabase, итог миграций `0001`–`0004`)

```sql
create type event_category as enum ('olympiad','hackathon','volunteering','summer','research','internship','competition','program');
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
  has_selection boolean,                  -- есть ли отбор; null = неизвестно, не показывать
  value int not null check (value between 1 and 5),  -- только сортировка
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
  title text not null, category activity_category, role text,  -- 12 категорий журнала, отдельный enum
  hours_per_week numeric, weeks int, result text,
  strengths text[] default '{}',   -- качества, которые увидит приёмная комиссия (из reveal-activity)
  common_app_text text check (char_length(common_app_text) <= 150),
  created_at timestamptz default now()
);


alter table profiles enable row level security;
alter table events enable row level security;
alter table signups enable row level security;
alter table activities enable row level security;

create policy "events readable by all signed-in" on events for select to authenticated using (true);
create policy "own profile" on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own signups" on signups for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own activities" on activities for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
```

Мероприятия вносятся вручную через Supabase Table Editor или `seed.sql`. В ленте показывать только
мероприятия с `deadline >= today` или `date_tbd = true`, сортировка: `is_featured`, затем `value` по убыванию (внутренний приоритет, в интерфейсе не показывать), затем дедлайн.

## «Раскрой активность» (Edge Function `reveal-activity`)

Диалог из шагов. Каждый вызов функции получает всю историю диалога и возвращает **только JSON**:

```json
{ "type": "question", "text": "Что ты делаешь сам, без мамы?", "suggestions": ["Касса", "Покупатели", "Товар"] }
```
или, когда информации достаточно (обычно после 2–4 вопросов):
```json
{
  "type": "story",
  "title": "Семейный магазин",
  "category": "family",
  "role": "Помощник в семейном магазине",
  "hours_per_week": 8, "weeks": 104, "result": null,
  "strengths": ["Ответственность", "Работа с людьми", "Финансы"],
  "common_app_text": "Run checkout and serve customers at our family store every weekend; handle daily cash and help restock 200+ items."
}
```

Правила для промпта:
- Тон тёплый и уважительный: любой опыт ценен (семья, подработка, спорт, хобби, помощь соседям). Никогда не оценивать
  и не принижать активность.
- Вопросы про конкретику: что делает сам, как часто и как долго, за что отвечает, чего добился или чему научился, с цифрами.
- Не выдумывать цифры и факты, которых не было в ответах. Если цифры нет — описание без неё.
- `common_app_text` на английском, глаголы действия, **не длиннее 150 символов** (проверять в коде; если длиннее — один повтор с просьбой сократить).
- `strengths` — 2–4 качества на русском из понятного списка (ответственность, лидерство, работа с людьми, инициатива,
  упорство, творчество, забота, финансы, организация, исследование).
- Валидировать JSON в коде (без строгого режима Groq: он бракует ответы); при ошибке — до двух повторов, последний на запасной модели `gpt-oss-20b`, затем понятное сообщение пользователю.
- Если ученик пишет об опасности или насилии, отвечает заранее написанный текст (111, 112, безопасный взрослый), а не ИИ.
- Ключ LLM только в Supabase secrets.

Экран `reveal.tsx`: чат (пузыри пользователя справа, ИИ слева, варианты ответа — нажимаемые чипы),
в конце карточка «Твоя история»: категория и частота, чипы качеств, описание для Common App с счётчиком символов,
кнопки «В портфолио» (сохраняет в `activities`) и «Уточнить» (продолжает диалог).

Категории активностей для журнала (шире, чем у мероприятий): учёба и олимпиады, технологии, волонтёрство,
лидерство, дебаты, предпринимательство, искусство, спорт, медиа, работа, семейные обязанности, другое.

## Опрос и план (миграция `0006_plan.sql`, Edge Function `build-plan`)

- Онбординг — 9 вопросов по одному на экран (класс, город, куда, направление, интересы, опыт, английский, часы в неделю,
  цель на год), у большинства «Свой вариант»; затем галочка согласия родителя и «Составить мой план».
- `build-plan` получает ответы и список актуальных мероприятий, периоды (зима–весна, лето, осень до конца 11 класса)
  считает код, ИИ заполняет шаги и ссылается только на мероприятия из списка (проверяется в коде). Если ИИ недоступен —
  шаблонный план. План хранится в `profiles.plan`, на главной блок «Твой план», во «Возможностях» — «Для тебя».

## «Личный проект» (миграция `0007_projects.sql`, Edge Function `project-ai`)

ИИ-наставник помогает придумать и согласовать собственный проект, разбивает его на недели, проверяет еженедельные
отчёты и в конце оформляет результат. Без оценок и баллов, тон тёплый.

- Таблицы: `personal_projects` (status drafting|active|done|paused, interview, idea, plan jsonb, completed_at) и
  `project_weeks` (week, task, deliverable, tip, status todo|submitted|accepted|needs_work, report_text, report_url,
  feedback jsonb, submitted_at). RLS: только свои (weeks — через project_id → user_id).
- Одна функция `project-ai` с полем `action`: `ideas` (ровно 3 идеи под город и интересы), `refine` (вопрос или
  уточнённая идея с `done_criteria`; нереалистичное — сузить и объяснить), `plan` (недели по числу недель идеи),
  `review` (accepted|needs_work строго по deliverable, не выдумывать; пустой или не по теме отчёт — needs_work),
  `stuck` (шаг поменьше и альтернатива). JSON проверяется в коде, повтор при ошибке, запасная модель,
  фиксированный ответ при опасных темах (как в reveal-activity). Ссылку из отчёта ИИ не открывает — проверяет текст.
- Идеи: реалистичны для школьника, без денег и опасных действий, без сбора персональных данных без согласия,
  встречи с незнакомыми взрослыми — только с участием взрослого.
- Экраны: интервью (5 вопросов) → 3 идеи («Выбрать» / «Хочу по-другому») → карточка с критериями → «Согласовать» →
  недели с прогрессом → отчёт → ответ ИИ, «Я застрял» → завершение: «Оформить для заявки» (в «Раскрой») и 1–2 конкурса.
- Демо для стенда: кнопка «Загрузить демо-проект» заполняет текущий аккаунт готовым проектом (6 недель, 2 приняты,
  3-я с отчётом и needs_work), потому что «Начать заново» стирает данные.

## «Пути поступивших» (миграция `0005_paths.sql`, вкладка «Истории»)

- `admission_paths` (история поступившего, видна только при `consent = true`), `path_steps` (шаги по 9/10/11 классу,
  `event_id` — ссылка на мероприятие), `meeting_requests` (тема, удобное время, контакт для связи — лучше родителя,
  галочка «Родитель знает»; ученик создаёт и видит только свои). Истории вносятся вручную через CSV в Table Editor.
- Встречи согласуются вручную, календаря нет. Под историями подпись «Каждый путь индивидуален — это ориентир, а не гарантия».
- Вкладки: Путь, Возможности, Менторы, Журнал, Раскрой. Внизу главной — «Начать заново» (удаляет данные этого телефона).

## Цели на главной (`src/lib/goals.ts`)

Шаблоны целей, прогресс считается из `activities`:
- 25 часов волонтёрства (сумма `hours_per_week * weeks` по category = volunteering)
- Личный проект (есть активность category = entrepreneurship или role = основатель / создатель / автор)
- Спортивное или творческое достижение (есть активность category = sport или art с result)
- Роль лидера (есть активность с role = организатор / лидер)

«Карта профиля» на главной — без баллов: сколько активностей в каждом направлении, какие длятся дольше 6 месяцев, и мягкая подсказка, если всё разовое.

## Как работать (правила для Claude Code)

1. Срок жёсткий: разработка началась 4 декабря, рабочая версия нужна 11 декабря. Делай по одному этапу за раз, в этом порядке
   (этапы со звёздочкой вырезаются первыми, если не успеваем):
   1) каркас: Expo Router, 4 вкладки, тема, шрифты;
   2) Supabase: клиент, миграция, seed; вход — анонимная сессия Supabase (вход по почте — этап со звёздочкой);
   3) лента мероприятий + карточка + запись (signups);
   4) Edge Function `reveal-activity` + экран «Раскрой активность» (см. ниже);
   5) журнал: список + форма; «В портфолио» из «Раскрой активность» сохраняет запись в журнал;
   6)* главная с картой профиля и целями; 7)* онбординг и вход по почте;
   8) EAS Build → APK (сделать пробную сборку уже после этапа 3, чтобы не узнать о проблемах в последний день).
2. Применённые миграции не редактировать: каждое изменение схемы — новый файл (оценки убраны в `0003_reveal.sql`).
3. После каждого этапа: приложение запускается (`npx expo start`), нет ошибок TypeScript, коротко скажи, что проверить в Expo Go.
4. Не добавляй функции, библиотеки и экраны сверх этого документа без вопроса.
5. Никаких секретов в коде приложения: в клиенте только `EXPO_PUBLIC_SUPABASE_URL` и `EXPO_PUBLIC_SUPABASE_ANON_KEY` из `.env`.
6. Тексты интерфейса на русском. Код, имена переменных и комментарии — на английском.
7. Пользователи — несовершеннолетние: собирай минимум данных (имя, почта, класс), в онбординге галочка согласия родителя.
