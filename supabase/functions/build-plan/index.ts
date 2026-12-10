// "Твой план": turns the onboarding survey into a plan for 1-2 years, built around real events from our feed.
// Nothing is stored here: the client saves the plan to its own profile.
// Period dates are computed in code; the model only fills in the steps. If the model fails, a template plan is returned.
// Required secret: GROQ_API_KEY. Optional: GROQ_MODEL.
import { withSupabase } from 'npm:@supabase/server@1';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b';
const FALLBACK_MODEL = 'openai/gpt-oss-20b';
const ATTEMPTS = 2; // then the template plan: the stand must always get a result
const MAX_EVENTS = 60;
const MAX_STEP = 160;
const MAX_ANSWER = 80;

type Survey = {
  grade: 9 | 10 | 11;
  city: string | null;
  target: string;
  major: string;
  interests: string[];
  experience: string[];
  english: string;
  hours: string;
  goal: string;
};
type FeedEvent = {
  id: string;
  title: string;
  category: string;
  level: string;
  city: string | null;
  is_online: boolean;
  deadline: string | null;
  date_tbd: boolean;
  grades: number[];
};
// build: collect experience; prepare: the summer before 11th grade; apply: autumn of 11th grade;
// finish: last school months; move: the summer before university.
type Phase = 'build' | 'prepare' | 'apply' | 'finish' | 'move';
type Period = { title: string; start: string; end: string; phase: Phase };
type Step = { text: string; event_id: string | null };
type Plan = {
  summary: string;
  periods: { title: string; steps: Step[] }[];
  source: 'ai' | 'template';
  created_at: string;
};

class UserError extends Error {}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const strList = (v: unknown, max: number) =>
  Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean).slice(0, 12) : [];

function parseBody(body: unknown): { survey: Survey; events: FeedEvent[] } {
  const b = (body ?? {}) as Record<string, unknown>;
  const s = (b.survey ?? {}) as Record<string, unknown>;
  const grade = Number(s.grade);
  if (![9, 10, 11].includes(grade)) throw new UserError('Не указан класс');
  const survey: Survey = {
    grade: grade as 9 | 10 | 11,
    city: str(s.city, MAX_ANSWER) || null,
    target: str(s.target, MAX_ANSWER),
    major: str(s.major, MAX_ANSWER),
    interests: strList(s.interests, MAX_ANSWER),
    experience: strList(s.experience, MAX_ANSWER),
    english: str(s.english, MAX_ANSWER),
    hours: str(s.hours, MAX_ANSWER),
    goal: str(s.goal, MAX_ANSWER),
  };
  const events = (Array.isArray(b.events) ? b.events : []).slice(0, MAX_EVENTS).flatMap((raw) => {
    const e = (raw ?? {}) as Record<string, unknown>;
    if (typeof e.id !== 'string' || typeof e.title !== 'string') return [];
    const deadline = typeof e.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.deadline) ? e.deadline : null;
    return [{
      id: e.id,
      title: str(e.title, 120),
      category: str(e.category, 30),
      level: str(e.level, 30),
      city: str(e.city, 60) || null,
      is_online: e.is_online === true,
      deadline,
      date_tbd: e.date_tbd === true,
      grades: Array.isArray(e.grades) ? e.grades.map(Number).filter(Number.isFinite) : [],
    }];
  });
  return { survey, events };
}

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

// Seasons: winter-spring (Dec-May), summer (Jun-Aug), autumn (Sep-Nov).
// The plan runs from now until the end of 11th grade; applications are sent in the autumn of 11th grade.
function periodsFor(grade: number, today = new Date()): Period[] {
  const m = today.getMonth() + 1;
  const schoolYear = m >= 9 ? today.getFullYear() : today.getFullYear() - 1; // year the current grade started
  const applyYear = schoolYear + (11 - grade); // autumn of 11th grade
  let y = m === 12 ? today.getFullYear() + 1 : today.getFullYear(); // December belongs to next year's winter-spring
  let season = m === 12 || m <= 5 ? 0 : m <= 8 ? 1 : 2;
  const periods: Period[] = [];
  for (let i = 0; i < 9; i++) {
    let period: Period;
    if (season === 0) {
      period = { title: `Зима–весна ${y}`, start: iso(y - 1, 12, 1), end: iso(y, 5, 31), phase: y === applyYear + 1 ? 'finish' : 'build' };
    } else if (season === 1) {
      period = { title: `Лето ${y}`, start: iso(y, 6, 1), end: iso(y, 8, 31), phase: y === applyYear ? 'prepare' : y > applyYear ? 'move' : 'build' };
    } else {
      period = { title: `Осень ${y}`, start: iso(y, 9, 1), end: iso(y, 11, 30), phase: y === applyYear ? 'apply' : 'build' };
    }
    periods.push(period);
    if (period.phase === 'move') break;
    if (period.phase === 'finish' && periods.length >= 2) break;
    season = (season + 1) % 3;
    if (season === 0) y += 1;
  }
  return periods;
}

const PHASES: Record<Phase, string> = {
  build: 'накопление опыта: проекты, олимпиады, конкурсы, волонтёрство, английский',
  prepare: 'лето перед 11 классом: летняя программа или проект, IELTS/SAT, эссе, список вузов',
  apply: 'подача заявок: эссе, рекомендации, дедлайны вузов, стипендии',
  finish: 'последние месяцы школы: оставшиеся заявки, стипендии, решения вузов',
  move: 'лето перед университетом: подготовка к учёбе и переезду',
};

// Only events the student can still take part in, in their city or anywhere.
function relevantEvents(survey: Survey, events: FeedEvent[]) {
  const city = survey.city?.toLowerCase();
  return events.filter(
    (e) =>
      // Next year's grade only for events without a fixed deadline: they come round again.
      (!e.grades.length || e.grades.includes(survey.grade) ||
        (!e.deadline && e.grades.includes(survey.grade + 1))) &&
      (!e.city || e.is_online || !city || e.city.toLowerCase().includes(city)),
  );
}

// An event fits a period if its deadline has not passed by the start of that period.
const fits = (e: FeedEvent, p: Period) => !e.deadline || e.deadline >= p.start;

const SYSTEM_PROMPT = `Ты опытный и добрый college counselor. Составляешь школьнику 9-11 класса из Казахстана план подготовки к поступлению.
Правила:
- Тёплый уважительный тон, обращение на «ты». Никаких оценок, баллов, рейтингов и обещаний поступления.
- План опирается на ответы ученика: класс, направление, интересы, опыт, английский, время в неделю, главная цель.
- Объём соответствует времени ученика: при 2-3 часах в неделю 1-2 шага на период, иначе 2-3. Каждый шаг конкретный и выполнимый.
- Шаги каждого периода соответствуют его этапу (указан после двоеточия). Этап «подача заявок» и «последние месяцы школы» обязательно включают отправку заявок в вузы; «лето перед университетом» — только выбор вуза и подготовку к учёбе.
- Мероприятия бери ТОЛЬКО из списка ниже и указывай их номер в поле "event". Не называй другие конкретные олимпиады, конкурсы, программы, вузы и сайты.
- Без мероприятия тоже можно: свой проект, подготовка к IELTS или SAT, эссе, волонтёрство рядом с домом.
- Не используй мероприятие, если его дедлайн раньше начала периода. Каждое мероприятие не больше одного раза.
- Не пиши даты и дедлайны в тексте шага: приложение показывает их само. Только русский язык, без английских слов вроде deadline.
- Шаг не длиннее ${MAX_STEP} символов, без рода (не «сделал/сделала»: пиши в повелительном наклонении, «Подай заявку…»).
Ответ только JSON без пояснений:
{"summary":"1-2 предложения, на чём строится план","periods":[{"steps":[{"text":"...","event":3},{"text":"...","event":null}]}]}
Число элементов в "periods" равно числу периодов, порядок тот же.`;

function describe(survey: Survey, periods: Period[], events: FeedEvent[]) {
  const list = events
    .map((e, i) => {
      const place = e.is_online ? 'онлайн' : e.city ?? 'вся страна';
      const when = e.deadline ? `дедлайн ${e.deadline}` : e.date_tbd ? 'даты уточняются' : 'без дедлайна';
      return `${i + 1}. ${e.title} (${e.category}, ${e.level}, ${place}, ${when})`;
    })
    .join('\n');
  return [
    `Сегодня ${new Date().toISOString().slice(0, 10)}.`,
    `Ученик: ${survey.grade} класс${survey.city ? `, город ${survey.city}` : ''}.`,
    `Хочет поступать: ${survey.target || 'не знает'}. Направление: ${survey.major || 'не знает'}.`,
    `Интересы: ${survey.interests.join(', ') || 'не указал'}. Уже делал: ${survey.experience.join(', ') || 'пока ничего'}.`,
    `Английский: ${survey.english || 'не указал'}. Время в неделю: ${survey.hours || 'не указал'}. Главная цель на год: ${survey.goal || 'не указал'}.`,
    `Периоды (${periods.length}):\n${periods.map((p, i) => `${i + 1}. ${p.title} (${p.start} — ${p.end}): ${PHASES[p.phase]}`).join('\n')}`,
    `Мероприятия:\n${list || 'нет'}`,
  ].join('\n\n');
}

function parsePlan(content: string, periods: Period[], events: FeedEvent[]): { plan?: Plan; problem?: string } {
  const json = content.slice(content.indexOf('{'), content.lastIndexOf('}') + 1);
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(json);
  } catch {
    return { problem: 'Ответ не JSON' };
  }
  const rawPeriods = Array.isArray(raw.periods) ? raw.periods : [];
  if (rawPeriods.length !== periods.length) return { problem: `Нужно ровно ${periods.length} периодов` };
  const used = new Set<string>();
  const result = periods.map((period, i) => {
    const steps = ((rawPeriods[i] as Record<string, unknown>)?.steps as unknown[]) ?? [];
    return {
      title: period.title,
      steps: (Array.isArray(steps) ? steps : []).slice(0, 4).flatMap((s): Step[] => {
        const step = (s ?? {}) as Record<string, unknown>;
        const text = str(step.text, MAX_STEP);
        if (!text) return [];
        const event = Number.isInteger(step.event) ? events[(step.event as number) - 1] : undefined;
        if (step.event != null && !event) return []; // a number we never gave: invented
        if (event && (used.has(event.id) || !fits(event, period))) return []; // text names a wrong event
        if (event) used.add(event.id);
        return [{ text, event_id: event?.id ?? null }];
      }),
    };
  });
  if (result.some((p) => !p.steps.length)) return { problem: 'В каждом периоде нужен хотя бы один подходящий шаг' };
  return {
    plan: { summary: str(raw.summary, 300), periods: result, source: 'ai', created_at: new Date().toISOString() },
  };
}

async function askModel(survey: Survey, periods: Period[], events: FeedEvent[]): Promise<Plan | null> {
  const key = Deno.env.get('GROQ_API_KEY');
  if (!key) return null;
  let fix = '';
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const model = attempt === ATTEMPTS ? FALLBACK_MODEL : MODEL;
    try {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({
          model,
          temperature: 0.4,
          reasoning_effort: 'low',
          max_completion_tokens: 2500,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: describe(survey, periods, events) + fix },
          ],
        }),
      });
      if (!res.ok) {
        console.error(`attempt ${attempt}: Groq ${res.status}`);
        continue;
      }
      const content = String((await res.json()).choices?.[0]?.message?.content ?? '');
      const { plan, problem } = parsePlan(content, periods, events);
      if (plan) return plan;
      console.error(`attempt ${attempt}: ${problem}`);
      fix = `\n\nТвой прошлый ответ: ${content.slice(0, 1500)}\nИсправь: ${problem}`;
    } catch (e) {
      console.error(`attempt ${attempt}: ${e instanceof Error ? e.name : 'error'}`);
    }
  }
  return null;
}

// Used when the model is unavailable: generic steps plus matching events from the feed.
function templatePlan(survey: Survey, periods: Period[], events: FeedEvent[]): Plan {
  const weakEnglish = /начина|средн|b1/i.test(survey.english);
  const english = weakEnglish ? 'Занимайся английским 3 раза в неделю: цель — уровень B2' : 'Подготовься и сдай IELTS или TOEFL';
  const generic: Record<Phase, string[][]> = {
    // Alternatives, used in turn so that periods do not repeat
    build: [
      ['Выбери одно направление и начни свой небольшой проект по нему', english],
      ['Найди волонтёрство рядом с домом или летнюю программу', 'Доведи свой проект до результата, который можно показать'],
      ['Возьми в своём проекте роль лидера: собери команду или помоги младшим', 'Запиши в журнал Qadam всё, что сделано за этот период'],
    ],
    prepare: [['Напиши черновик главного эссе о самом важном опыте', 'Составь список вузов и их требований']],
    apply: [['Подай заявки в вузы: проверь дедлайны каждого', 'Попроси рекомендации у учителей заранее']],
    finish: [['Проверь дедлайны вузов и стипендий, которые ещё открыты', 'Подай документы на стипендии и финансовую помощь']],
    move: [['Сравни предложения вузов и выбери свой', 'Подготовь документы для учёбы за рубежом']],
  };
  const used = new Set<string>();
  return {
    summary: `План до поступления для ${survey.grade} класса${survey.major ? `, направление: ${survey.major}` : ''}.`,
    source: 'template',
    created_at: new Date().toISOString(),
    periods: periods.map((period) => {
      const event = events.find((e) => !used.has(e.id) && fits(e, period) && (!e.deadline || e.deadline <= period.end));
      const steps: Step[] = [];
      if (event) {
        used.add(event.id);
        steps.push({ text: `Подай заявку: ${event.title}`, event_id: event.id });
      }
      const options = generic[period.phase];
      const turn = periods.filter((p, i) => p.phase === period.phase && i < periods.indexOf(period)).length;
      steps.push(...options[turn % options.length].slice(0, event ? 1 : 2).map((text) => ({ text, event_id: null })));
      return { title: period.title, steps };
    }),
  };
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req) => {
    try {
      const { survey, events } = parseBody(await req.json().catch(() => null));
      const periods = periodsFor(survey.grade);
      const relevant = relevantEvents(survey, events);
      const plan = (await askModel(survey, periods, relevant)) ?? templatePlan(survey, periods, relevant);
      return Response.json(plan);
    } catch (e) {
      if (e instanceof UserError) return Response.json({ error: e.message }, { status: 400 });
      console.error(e instanceof Error ? e.name : 'error');
      return Response.json({ error: 'Что-то пошло не так. Попробуй ещё раз' }, { status: 500 });
    }
  }),
};
