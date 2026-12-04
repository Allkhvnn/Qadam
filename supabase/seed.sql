-- Qadam: 5 TEST events (not real). Paste into SQL Editor and run after 0001_init.sql.
-- Delete them later with: delete from events where title like '[TEST]%';

insert into events
  (title, organizer, description, category, level, participation, city, is_online,
   deadline, event_date, date_tbd, registration_url, value, highlights, is_featured, verified_at)
values
  ('[TEST] Международная олимпиада по математике', 'Тестовый организатор',
   'Тестовое мероприятие для проверки ленты.', 'olympiad', 'international', '{participant}',
   'Алматы', false, current_date + 30, current_date + 60, false,
   'https://example.com/olympiad', 5, '{Награда}', true, current_date),

  ('[TEST] Хакатон по ИИ для школьников', 'Тестовый организатор',
   'Командный хакатон на 48 часов.', 'hackathon', 'national', '{participant,volunteer}',
   'Астана', false, current_date + 20, current_date + 40, false,
   'https://example.com/hackathon', 4, '{Свой проект,Можно волонтёром}', false, current_date),

  ('[TEST] Волонтёрство на городском фестивале', 'Тестовый организатор',
   'Помощь в организации фестиваля.', 'volunteering', 'city', '{volunteer}',
   'Шымкент', false, current_date + 10, current_date + 15, false,
   'https://example.com/volunteer', 2, '{Можно волонтёром}', false, current_date),

  ('[TEST] Летняя программа в Европе', 'Тестовый организатор',
   'Двухнедельная летняя школа.', 'summer', 'international', '{participant}',
   null, false, null, null, true,
   'https://example.com/summer', 4, '{}', false, current_date),

  ('[TEST] Онлайн-стажировка в исследовательской лаборатории', 'Тестовый организатор',
   'Удалённая исследовательская стажировка.', 'research', 'international', '{participant}',
   null, true, current_date + 45, null, false,
   'https://example.com/research', 5, '{Свой проект}', false, current_date);
