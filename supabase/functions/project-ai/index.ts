// "Личный проект": the AI mentor. One function, the step is chosen by `action`:
// ideas (3 project ideas), refine (question or the agreed card), plan (weeks), review (weekly report), stuck (help).
// Nothing is stored here: the client saves the project to its own tables.
// Required secret: GROQ_API_KEY. Optional: GROQ_MODEL.
import { withSupabase } from 'npm:@supabase/server@1';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b';
const FALLBACK_MODEL = 'openai/gpt-oss-20b';
const ATTEMPTS = 3; // the last one on the fallback model
const MAX_INPUT = 2000;
const MAX_EVENTS = 60;
const DIFFICULTIES = ['лёгкий', 'средний', 'сложный'];

class UserError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Same text and pattern as in reveal-activity: written by people, not by the model.
const DANGER_TEXT =
  'Спасибо, что пишешь об этом. Ты не виноват(а), и с этим не нужно оставаться в одиночку. ' +
  'Позвони 111: это бесплатно, круглосуточно и конфиденциально. Если опасность прямо сейчас, звони 112. ' +
  'Можно рассказать и взрослому, с которым тебе безопасно: школьному психологу, учителю или родственнику. ' +
  'Я программа и не могу позвать на помощь.';
const DANGER_PATTERN =
  /меня.{0,30}(бьют|бь[её]т|избива|насилу|домога)|(хочу|хочется) умереть|не хочу (больше )?жить|поконч.{0,10} с собой|(убить|убью|порезать|режу) себя/i;

const SAFETY = `Безопасность (обязательно):
- Проект реалистичен для школьника: без вложения денег, без опасных действий, без поездок без взрослых.
- Не собирать персональные данные людей (имена, телефоны, фото, адреса) без их согласия; опросы — анонимные.
- Встречи с незнакомыми взрослыми — только вместе с родителем, учителем или другим знакомым взрослым.
- Тёплый тон наставника, на «ты», без рода (не «сделал/сделала», а повелительное наклонение или «у тебя получилось»).
- Никаких оценок, баллов и обещаний поступления.`;

type Json = Record<string, unknown>;
type Idea = {
  title: string;
  problem: string;
  actions: string;
  result: string;
  weeks: number;
  why_valued: string;
  difficulty: string;
  done_criteria?: string[];
};

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const strList = (v: unknown, max: number, count = 12) =>
  Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean).slice(0, count) : [];

// ---------- model call with retries ----------

async function askJSON<T>(system: string, user: string, parse: (raw: Json) => T | string): Promise<T> {
  const key = Deno.env.get('GROQ_API_KEY');
  if (!key) throw new UserError('ИИ не настроен: нет GROQ_API_KEY', 500);
  let model = MODEL;
  let fix = '';
  let failure = '';
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (attempt === ATTEMPTS) model = FALLBACK_MODEL;
    try {
      // No response_format: Groq sometimes rejects this model's output in strict JSON mode.
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({
          model,
          temperature: 0.5,
          reasoning_effort: 'low',
          max_completion_tokens: 2500,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user + fix },
          ],
        }),
      });
      if (res.status === 429) {
        if (model === FALLBACK_MODEL) {
          throw new UserError('Сейчас много запросов к ИИ. Подожди минуту и нажми «Повторить»', 429);
        }
        failure = 'limit';
        model = FALLBACK_MODEL;
        continue;
      }
      if (res.status === 401) throw new UserError('ИИ не настроен: неверный GROQ_API_KEY', 500);
      if (!res.ok) {
        failure = String(res.status);
        console.error(`attempt ${attempt}: Groq ${res.status}`);
        continue;
      }
      const content = String((await res.json()).choices?.[0]?.message?.content ?? '');
      let raw: Json | null = null;
      try {
        raw = JSON.parse(content.slice(content.indexOf('{'), content.lastIndexOf('}') + 1));
      } catch {
        raw = null;
      }
      const result = raw ? parse(raw) : 'Ответ не JSON';
      if (typeof result !== 'string') return result;
      failure = 'ответ';
      console.error(`attempt ${attempt}: ${result}`);
      fix = `\n\nТвой прошлый ответ: ${content.slice(0, 1500)}\nИсправь: ${result}`;
    } catch (e) {
      if (e instanceof UserError) throw e;
      failure = e instanceof Error ? e.name : 'error';
      console.error(`attempt ${attempt}: ${failure}`);
    }
  }
  throw new UserError(`ИИ не смог ответить. Нажми «Повторить» (код: ${failure})`, 502);
}

// ---------- shared parts ----------

const IDEA_FIELDS = `"title":"короткое название","problem":"какую проблему решает","actions":"что конкретно сделаешь",
"result":"измеримый результат с числом","weeks":6,"why_valued":"почему это ценят вузы — 1 фраза","difficulty":"лёгкий|средний|сложный"`;

function parseIdea(raw: unknown, withCriteria: boolean): Idea | string {
  const r = (raw ?? {}) as Json;
  const idea: Idea = {
    title: str(r.title, 80),
    problem: str(r.problem, 300),
    actions: str(r.actions, 400),
    result: str(r.result, 200),
    weeks: Number(r.weeks),
    why_valued: str(r.why_valued, 200),
    difficulty: str(r.difficulty, 20).toLowerCase(),
  };
  if (!idea.title || !idea.problem || !idea.actions || !idea.result || !idea.why_valued) return 'Заполни все поля идеи';
  if (!Number.isInteger(idea.weeks) || idea.weeks < 3 || idea.weeks > 10) return 'weeks — целое число от 3 до 10';
  if (!DIFFICULTIES.includes(idea.difficulty)) return 'difficulty — одно из: лёгкий, средний, сложный';
  if (!/\d/.test(idea.result)) return 'В result нужен измеримый результат с числом';
  if (withCriteria) {
    idea.done_criteria = strList(r.done_criteria, 150, 5);
    if (idea.done_criteria.length < 2) return 'done_criteria — 2-5 проверяемых пунктов';
  }
  return idea;
}

function describeStudent(survey: Json) {
  const list = (k: string) => strList(survey[k], 80).join(', ') || 'не указано';
  return [
    `${str(survey.grade, 5) || '?'} класс, ${str(survey.city, 80) || 'город не указан'}.`,
    `Направление: ${str(survey.major, 80) || 'не знает'}. Интересы: ${list('interests')}.`,
    `Уже делал: ${list('experience')}. Хочет изменить вокруг себя: ${list('change')}.`,
    `Время в неделю: ${str(survey.hours, 80) || 'не указано'}. Цель на год: ${str(survey.goal, 80) || 'не указана'}.`,
  ].join('\n');
}

function ideaText(idea: Idea) {
  return [
    `Название: ${idea.title}`,
    `Проблема: ${idea.problem}`,
    `Действия: ${idea.actions}`,
    `Результат: ${idea.result}`,
    `Недель: ${idea.weeks}`,
    idea.done_criteria?.length ? `Критерии готовности: ${idea.done_criteria.join('; ')}` : '',
  ].filter(Boolean).join('\n');
}

// ---------- actions ----------

async function ideas(body: Json) {
  const survey = (body.survey ?? {}) as Json;
  const wishes = strList(body.wishes, 100, 6);
  const exclude = strList(body.exclude, 100, 12);
  const activities = strList(body.activities, 100, 10);
  const system = `Ты добрый наставник школьников 9-11 класса из Казахстана. Придумываешь личный проект, который ученик сделает сам за несколько недель.
Правила:
- Ровно 3 разные идеи, привязанные к городу (или селу) и интересам ученика. Учитывай, что в селе меньше возможностей, чем в большом городе.
- Каждая идея решает понятную местную проблему и даёт измеримый результат с числом (например, «опросить 50 жителей», «провести 3 мастер-класса»).
- Объём под время ученика в неделю; weeks от 4 до 8.
- Если ученик уже чем-то занимается, одна идея может вырасти из этого.
${SAFETY}
Ответ только JSON: {"ideas":[{${IDEA_FIELDS}}]}`;
  const user = [
    describeStudent(survey),
    activities.length ? `Активности из журнала: ${activities.join('; ')}.` : '',
    wishes.length ? `Пожелания к новым идеям: ${wishes.join('; ')}.` : '',
    exclude.length ? `Не повторяй эти идеи: ${exclude.join('; ')}.` : '',
  ].filter(Boolean).join('\n\n');
  return askJSON(system, user, (raw) => {
    const list = Array.isArray(raw.ideas) ? raw.ideas : [];
    if (list.length !== 3) return 'Нужно ровно 3 идеи';
    const parsed = list.map((i) => parseIdea(i, false));
    const bad = parsed.find((p) => typeof p === 'string');
    return bad ? (bad as string) : { ideas: parsed as Idea[] };
  });
}

async function refine(body: Json) {
  const idea = parseIdea(body.idea, false);
  if (typeof idea === 'string') throw new UserError('Нет идеи проекта', 400);
  const messages = (Array.isArray(body.messages) ? body.messages : []).slice(-12).map((m) => {
    const msg = (m ?? {}) as Json;
    return `${msg.role === 'user' ? 'Ученик' : 'Наставник'}: ${str(msg.content, 600)}`;
  });
  const finalize = body.finalize === true || messages.length >= 8;
  const system = `Ты добрый наставник. Вместе с учеником доводишь идею личного проекта до согласованной карточки.
Правила:
- ${finalize ? 'Сейчас верни карточку (type "idea").' : 'Если не хватает одной важной детали, задай ОДИН короткий вопрос (type "question"). Иначе верни карточку.'}
- Учитывай пожелания ученика. Если проект нереалистичен по времени или навыкам — сузь его и объясни почему в поле "note".
- done_criteria — 2-4 проверяемых пункта: по ним в конце видно, что проект готов.
${SAFETY}
Ответ только JSON, один из двух:
{"type":"question","text":"..."}
{"type":"idea",${IDEA_FIELDS},"done_criteria":["...","..."],"note":"что изменилось и почему (или пустая строка)"}`;
  const user = `Идея:\n${ideaText(idea)}\n\nДиалог:\n${messages.join('\n') || '(ученик выбрал эту идею)'}`;
  return askJSON(system, user, (raw) => {
    if (raw.type === 'question' && !finalize) {
      const text = str(raw.text, 300);
      return text ? { type: 'question', text } : 'Пустой вопрос';
    }
    if (raw.type !== 'idea') return finalize ? 'Нужен type "idea"' : 'type должен быть question или idea';
    const parsed = parseIdea(raw, true);
    return typeof parsed === 'string' ? parsed : { type: 'idea', ...parsed, note: str(raw.note, 300) };
  });
}

async function plan(body: Json) {
  const idea = parseIdea(body.idea, true);
  if (typeof idea === 'string') throw new UserError('Нет согласованной идеи', 400);
  const hours = str(body.hours, 60) || 'около 3 часов';
  const events = (Array.isArray(body.events) ? body.events : []).slice(0, MAX_EVENTS).flatMap((e) => {
    const ev = (e ?? {}) as Json;
    return typeof ev.id === 'string' && typeof ev.title === 'string'
      ? [{ id: ev.id, title: str(ev.title, 120), category: str(ev.category, 30) }]
      : [];
  });
  const system = `Ты добрый наставник. Разбиваешь согласованный личный проект школьника на недели.
Правила:
- Ровно ${idea.weeks} недель, по порядку. Нагрузка — не больше «${hours}» в неделю.
- task — что сделать за неделю; deliverable — что сдать в конце недели, конкретно и проверяемо (фото, таблица, список, текст, ссылка);
  tip — как начать, одна практичная подсказка.
- Последняя неделя — оформить итог: что сделано, цифры, чему научился(лась).
- Из списка мероприятий выбери 0-2, куда можно подать этот проект (номера в "events"); если ничего не подходит — пустой список.
${SAFETY}
Ответ только JSON: {"weeks":[{"week":1,"task":"...","deliverable":"...","tip":"..."}],"events":[3]}`;
  const user = `Проект:\n${ideaText(idea)}\n\nМероприятия:\n${events.map((e, i) => `${i + 1}. ${e.title} (${e.category})`).join('\n') || 'нет'}`;
  return askJSON(system, user, (raw) => {
    const weeks = Array.isArray(raw.weeks) ? raw.weeks : [];
    if (weeks.length !== idea.weeks) return `Нужно ровно ${idea.weeks} недель`;
    const parsed = weeks.map((w, i) => {
      const r = (w ?? {}) as Json;
      return { week: i + 1, task: str(r.task, 300), deliverable: str(r.deliverable, 300), tip: str(r.tip, 300) };
    });
    if (parsed.some((w) => !w.task || !w.deliverable)) return 'У каждой недели нужны task и deliverable';
    const eventIds = (Array.isArray(raw.events) ? raw.events : [])
      .map((n) => events[Number(n) - 1]?.id)
      .filter((id, i, all): id is string => !!id && all.indexOf(id) === i)
      .slice(0, 2);
    return { weeks: parsed, event_ids: eventIds };
  });
}

async function review(body: Json) {
  const task = str(body.task, 400);
  const deliverable = str(body.deliverable, 400);
  const report = str(body.report_text, MAX_INPUT);
  const url = str(body.report_url, 500);
  // An empty report needs no model: the answer is clear.
  if (report.length < 10) {
    return {
      status: 'needs_work',
      good: 'Ты не забыл(а) про эту неделю — это уже хорошо.',
      improve: `Опиши в отчёте, что сделано: ${deliverable}`,
      next: 'Напиши 3-5 предложений: что сделал(а), какие цифры получились, что было сложно.',
    };
  }
  const system = `Ты добрый наставник. Проверяешь еженедельный отчёт школьника по личному проекту.
Правила:
- Сравнивай ТОЛЬКО с тем, что нужно было сдать (deliverable). Не выдумывай того, чего нет в отчёте.
- Ссылку ты открыть не можешь: суди по тексту. Если всё главное есть только по ссылке, попроси кратко описать результат в тексте.
- accepted — если отчёт показывает, что deliverable сделан (пусть не идеально). needs_work — если главного нет, отчёт пустой или не по теме.
- good — что получилось (конкретно, по отчёту); improve — что улучшить, а при needs_work — что именно доделать; next — следующий шаг.
${SAFETY}
Ответ только JSON: {"status":"accepted|needs_work","good":"...","improve":"...","next":"..."}`;
  const user = `Задача недели: ${task}\nЧто нужно сдать: ${deliverable}\n\nОтчёт ученика:\n${report}${url ? `\n\nСсылка (не открывается): ${url}` : ''}`;
  return askJSON(system, user, (raw) => {
    const status = raw.status === 'accepted' || raw.status === 'needs_work' ? raw.status : null;
    if (!status) return 'status — accepted или needs_work';
    const out = { status, good: str(raw.good, 400), improve: str(raw.improve, 400), next: str(raw.next, 300) };
    return out.good && out.improve && out.next ? out : 'Заполни good, improve и next';
  });
}

async function stuck(body: Json) {
  const system = `Ты добрый наставник. Школьник застрял на задаче недели личного проекта. Помоги сдвинуться с места.
Правила:
- smaller_step — очень маленький шаг на 15-30 минут, который можно сделать сегодня.
- alternative — другой способ получить то же, что нужно сдать, если исходный путь не работает.
${SAFETY}
Ответ только JSON: {"smaller_step":"...","alternative":"..."}`;
  const user = `Задача недели: ${str(body.task, 400)}\nЧто нужно сдать: ${str(body.deliverable, 400)}\n\nГде застрял(а): ${str(body.text, 1000) || 'не написал(а)'}`;
  return askJSON(system, user, (raw) => {
    const out = { smaller_step: str(raw.smaller_step, 400), alternative: str(raw.alternative, 400) };
    return out.smaller_step && out.alternative ? out : 'Заполни smaller_step и alternative';
  });
}

const ACTIONS: Record<string, (body: Json) => Promise<unknown>> = { ideas, refine, plan, review, stuck };

// Everything the student typed themselves, checked for danger before any model call.
function studentText(body: Json) {
  const survey = (body.survey ?? {}) as Json;
  const messages = Array.isArray(body.messages) ? body.messages : [];
  return [
    ...Object.values(survey).flatMap((v) => (Array.isArray(v) ? v : [v])),
    ...(Array.isArray(body.wishes) ? body.wishes : []),
    ...messages.filter((m) => (m as Json)?.role === 'user').map((m) => (m as Json).content),
    body.report_text,
    body.text,
  ].map((v) => (typeof v === 'string' ? v : '')).join('\n');
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req) => {
    try {
      const body = ((await req.json().catch(() => null)) ?? {}) as Json;
      const action = ACTIONS[String(body.action)];
      if (!action) throw new UserError('Неизвестное действие', 400);
      if (DANGER_PATTERN.test(studentText(body))) return Response.json({ type: 'danger', text: DANGER_TEXT });
      return Response.json(await action(body));
    } catch (e) {
      if (e instanceof UserError) return Response.json({ error: e.message }, { status: e.status });
      console.error(e instanceof Error ? e.name : 'error');
      return Response.json({ error: 'Что-то пошло не так. Попробуй ещё раз' }, { status: 500 });
    }
  }),
};
