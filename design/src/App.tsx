import { useState, type ReactNode } from "react";

type Screen = "onboarding" | "home" | "opportunities" | "check" | "journal" | "mentor";

const colors = {
  blue: "#2B3FE0",
  yellow: "#FFB547",
  pink: "#FF6B8A",
  green: "#0E9F7E",
  purple: "#7B5CF0",
};

function Icon({
  name,
  size = 22,
  strokeWidth = 1.9,
}: {
  name: string;
  size?: number;
  strokeWidth?: number;
}) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="M3 11.2 12 4l9 7.2" /><path d="M5.5 9.5V20h13V9.5M9.5 20v-6h5v6" /></>,
    spark: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z" /><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
    book: <><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v17H7.5A3.5 3.5 0 0 0 4 22V5.5Z" /><path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H13v17h3.5A3.5 3.5 0 0 1 20 22V5.5Z" /></>,
    chat: <><path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 10.3 10.3 0 0 1-4-.8L3 21l1.6-4.4A8.1 8.1 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></>,
    target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="m15 9 5-5m-1 0h1v1" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    code: <><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2-11-4 14" /></>,
    heart: <path d="M20.5 5.8c-2-2-5.2-1.8-7.1.2L12 7.5 10.6 6c-1.9-2-5.1-2.2-7.1-.2-2.1 2.1-2 5.4.1 7.5L12 21l8.4-7.7c2.1-2.1 2.2-5.4.1-7.5Z" />,
    science: <><path d="M9 3h6M10 3v6l-5.5 9.2A1.8 1.8 0 0 0 6.1 21h11.8a1.8 1.8 0 0 0 1.6-2.8L14 9V3" /><path d="M7.5 15h9" /></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1.5a1.8 1.8 0 0 0 0-3.6h-.7a1.7 1.7 0 0 1 0-3.4H16a5 5 0 0 0 5-5c0-3.3-3.7-6-9-6Z" /><path d="M7.5 10h.01M10 6.5h.01M15 7h.01" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="3" /><path d="M9 7V4h6v3M3 12h18M10 12v2h4v-2" /></>,
    trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" /><path d="M8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-4 2h8" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    arrow: <><path d="M5 12h14m-5-5 5 5-5 5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    copy: <><rect x="8" y="8" width="11" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4 20-7Z" /><path d="M22 2 11 13" /></>,
    flag: <><path d="M5 22V4m0 1h11l-2 3 2 3H5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name] ?? paths.spark}
    </svg>
  );
}

function IconTile({ name, color, className = "" }: { name: string; color: string; className?: string }) {
  return <div className={`icon-tile ${className}`} style={{ backgroundColor: `${color}18`, color }}><Icon name={name} /></div>;
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return <header className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div><button className="avatar" aria-label="Профиль">А</button></header>;
}

function BottomNav({ screen, setScreen }: { screen: Screen; setScreen: (s: Screen) => void }) {
  const items = [
    { id: "home" as Screen, label: "Путь", icon: "home" },
    { id: "opportunities" as Screen, label: "Возможности", icon: "spark" },
    { id: "journal" as Screen, label: "Журнал", icon: "book" },
    { id: "mentor" as Screen, label: "Ментор", icon: "chat" },
  ];
  return <nav className="bottom-nav">{items.map((item) => <button key={item.id} className={screen === item.id || (screen === "check" && item.id === "journal") ? "active" : ""} onClick={() => setScreen(item.id)}><Icon name={item.icon} size={19} /><span>{item.label}</span></button>)}</nav>;
}

function Onboarding({ done }: { done: () => void }) {
  const [country, setCountry] = useState("США");
  const [interests, setInterests] = useState<string[]>(["IT", "Дизайн"]);
  const interestItems = [
    ["Экономика", "briefcase", colors.yellow], ["IT", "code", colors.purple],
    ["Социалка", "heart", colors.pink], ["Медицина", "plus", colors.green],
    ["Дизайн", "palette", colors.blue], ["Наука", "science", colors.yellow],
  ];
  const toggle = (value: string) => setInterests((old) => old.includes(value) ? old.filter((i) => i !== value) : [...old, value]);
  return <main className="onboarding page">
    <div className="brand"><span className="brand-mark"><Icon name="arrow" size={20} /></span>Qadam</div>
    <section className="hero-illustration">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" />
      <div className="step-dot d1">1</div><div className="step-dot d2">2</div><div className="step-dot d3">3</div>
      <svg className="path-line" viewBox="0 0 330 145" fill="none"><path d="M10 128C62 120 47 66 105 72c50 6 52 50 103 30 33-13 28-61 92-72" stroke="#2B3FE0" strokeWidth="4" strokeDasharray="7 9" strokeLinecap="round" /></svg>
      <div className="cap"><Icon name="book" size={30} /><span>Твой путь</span></div>
    </section>
    <h1 className="onboarding-title">Куда мечтаешь<br />поступить?</h1>
    <div className="country-grid">{["США", "Европа", "Азия", "Не знаю"].map((item, index) => <button key={item} onClick={() => setCountry(item)} className={country === item ? "selected" : ""}><span>{["US", "EU", "AS", "?"][index]}</span>{item}{country === item && <i><Icon name="check" size={13} strokeWidth={3} /></i>}</button>)}</div>
    <div className="section-label"><h2>Что тебе интересно?</h2><span>Можно несколько</span></div>
    <div className="interest-grid">{interestItems.map(([label, icon, color]) => <button key={label} onClick={() => toggle(label)} className={interests.includes(label) ? "selected" : ""}><IconTile name={icon} color={color} />{label}<i><Icon name={interests.includes(label) ? "check" : "plus"} size={14} strokeWidth={2.5} /></i></button>)}</div>
    <button className="primary-button" onClick={done}>Построить мой путь <Icon name="arrow" size={20} /></button>
  </main>;
}

function ProgressRing() {
  return <div className="progress-ring">
    <svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="66" className="ring-bg" /><circle cx="80" cy="80" r="66" className="ring-value" /></svg>
    <div><strong>62</strong><span>/100</span><small>СИЛА ПРОФИЛЯ</small></div>
  </div>;
}

function Home() {
  const scores = [["Глубина", 68, colors.blue], ["Постоянство", 54, colors.yellow], ["Влияние", 71, colors.pink], ["Лидерство", 45, colors.purple]];
  const goals = [
    ["25 часов волонтёрства", "18/25", 72, "heart", colors.pink],
    ["Личный проект", "40%", 40, "code", colors.purple],
    ["Спортивное достижение", "Готово", 100, "trophy", colors.green],
    ["Роль лидера", "0/1", 4, "flag", colors.yellow],
  ];
  return <main className="page with-nav"><Header title="Сәлем, Айгерим" subtitle="До заявки — 18 месяцев" />
    <section className="profile-card"><div><span className="eyebrow">ТВОЙ ПРОГРЕСС</span><h2>Профиль становится<br />сильнее</h2><p>+4 балла за этот месяц</p></div><ProgressRing /></section>
    <div className="score-grid">{scores.map(([name, score, color]) => <div className="score-card" key={name as string}><div className="mini-ring" style={{ "--value": `${score}%`, "--color": color } as React.CSSProperties}><span>{score}</span></div><p>{name}</p></div>)}</div>
    <div className="section-heading"><div><span className="eyebrow">ТВОЙ ПЛАН</span><h2>Цели до 11 класса</h2></div><button>Все цели <Icon name="arrow" size={16} /></button></div>
    <div className="goal-list">{goals.map(([name, value, progress, icon, color]) => <article className="goal-card" key={name as string}><IconTile name={icon as string} color={color as string} /><div className="goal-main"><div><h3>{name}</h3><b style={{ color: progress === 100 ? colors.green : "#12141C" }}>{value}</b></div><div className="progress-track"><span style={{ width: `${progress}%`, backgroundColor: color as string }} /></div></div></article>)}</div>
  </main>;
}

function ValueBars({ value, light = false }: { value: number; light?: boolean }) {
  return <div className={`value-bars ${light ? "light" : ""}`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= value ? "filled" : ""} style={{ height: `${7 + i * 3}px` }} />)}</div>;
}

function Opportunities({ openCheck }: { openCheck: () => void }) {
  const categories = [["Все", "spark", colors.blue], ["Олимпиады", "trophy", colors.yellow], ["Волонтёрство", "heart", colors.pink], ["Программы", "sun", colors.green]];
  const [category, setCategory] = useState("Все");
  return <main className="page with-nav"><Header title="Возможности" subtitle="Только то, что ценят вузы" />
    <div className="category-row">{categories.map(([name, icon, color]) => <button key={name} className={category === name ? "active" : ""} onClick={() => setCategory(name)}><IconTile name={icon} color={category === name ? "#fff" : color} /><span>{name}</span></button>)}</div>
    <article className="featured-card">
      <div className="featured-top"><span>ВЫБОР QADAM</span><span className="deadline">До 14 марта</span></div>
      <IconTile name="trophy" color={colors.yellow} className="featured-icon" />
      <p>Международная олимпиада</p><h2>Infomatrix Asia</h2><h3>IT-проекты, которые заметят вузы</h3>
      <div className="featured-value"><div><small>ЦЕННОСТЬ ДЛЯ ВУЗОВ</small><strong>Очень высокая</strong></div><ValueBars value={5} light /></div>
      <button onClick={openCheck}>Записаться через Qadam <Icon name="arrow" size={19} /></button>
    </article>
    <div className="section-heading compact"><h2>Сейчас актуально</h2><button>Смотреть все</button></div>
    <div className="opportunity-list">
      <article><IconTile name="spark" color={colors.purple} /><div><span>AI · КОМАНДА 3–5 ЧЕЛОВЕК</span><h3>HackAlem AI</h3><p>Реши реальную задачу с AI</p><div className="card-value"><ValueBars value={5} /><b>5/5</b></div></div><button onClick={openCheck}><Icon name="arrow" size={17} /></button></article>
      <article><IconTile name="code" color={colors.blue} /><div><span>ХАКАТОН · АСТАНА</span><h3>AlemPlus Hackathon</h3><p>48 часов на свой продукт</p><div className="card-value"><ValueBars value={4} /><b>4/5</b></div></div><button onClick={openCheck}><Icon name="arrow" size={17} /></button></article>
    </div>
  </main>;
}

function CheckScreen({ back }: { back: () => void }) {
  const criteria = [["Уровень", "Школа"], ["Роль", "Участник"], ["Срок", "1 день"], ["Результат", "Нет"], ["Отбор", "Нет"]];
  const [selected, setSelected] = useState<Record<string, number>>({ Уровень: 0, Роль: 0, Срок: 0 });
  return <main className="page check-page with-nav">
    <div className="simple-header"><button onClick={back}>‹</button><div><h1>Проверка ценности</h1><p>Узнай, как это видит приёмная комиссия</p></div></div>
    <div className="activity-input"><IconTile name="heart" color={colors.pink} /><div><span>ТВОЯ АКТИВНОСТЬ</span><strong>Волонтёр на школьном турнире по футболу</strong></div><button><Icon name="palette" size={18} /></button></div>
    <section className="gauge-card">
      <div className="gauge"><svg viewBox="0 0 200 112"><path d="M20 100a80 80 0 0 1 160 0" pathLength="100" /><path className="gauge-value" d="M20 100a80 80 0 0 1 160 0" pathLength="100" /></svg><div><strong>2<span>/10</span></strong><small>ЦЕННОСТЬ</small></div></div>
      <h2>Слабо для заявки в вуз</h2><p>Но активность можно усилить — покажем как</p>
      <div className="criteria-chips">{criteria.map(([key, value]) => <span key={key}><b>{key}</b>{value}</span>)}</div>
    </section>
    <section className="simulator"><div className="section-heading compact"><div><span className="eyebrow">СИМУЛЯТОР</span><h2>А что, если...</h2></div><span className="new-score">до 7/10</span></div>
      {[
        ["Уровень", ["Школа", "Город", "Страна"]],
        ["Роль", ["Участник", "Организатор", "Лидер"]],
        ["Срок", ["1 день", "1 месяц", "3+ месяца"]],
      ].map(([title, options]) => <div className="segment-row" key={title as string}><label>{title}</label><div>{(options as string[]).map((option, index) => <button key={option} onClick={() => setSelected((s) => ({ ...s, [title as string]: index }))} className={selected[title as string] === index ? "active" : ""}>{option}</button>)}</div></div>)}
    </section>
    <section className="boost-section"><span className="eyebrow">СЛЕДУЮЩИЙ ШАГ</span><h2>Как усилить</h2>
      <article><IconTile name="heart" color={colors.pink} /><div><h3>Организуй турнир сам</h3><p>Собери команду и партнёров</p></div><b>8/10</b></article>
      <article><IconTile name="flag" color={colors.yellow} /><div><h3>Стань лидером волонтёров</h3><p>Координируй 10+ человек</p></div><b>6/10</b></article>
    </section>
  </main>;
}

function Journal({ openCheck }: { openCheck: () => void }) {
  const bars = [38, 62, 45, 78, 58, 88, 68];
  return <main className="page with-nav"><Header title="Журнал" subtitle="Твой опыт — в одном месте" />
    <section className="hours-card"><div className="hours-head"><div><span>ВСЕГО ЗА ГОД</span><strong>186 <small>часов</small></strong></div><span className="streak"><Icon name="spark" size={15} /> 5 недель подряд</span></div>
      <div className="bar-chart">{bars.map((height, index) => <div key={index}><i style={{ height: `${height}%` }} /><span>{["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"][index]}</span></div>)}</div>
    </section>
    <div className="journal-summary"><div><b>4</b><span>активности</span></div><div><b>2</b><span>достижения</span></div><div><b>7.1</b><span>средний балл</span></div></div>
    <div className="section-heading compact"><div><span className="eyebrow">МОЙ ОПЫТ</span><h2>Активности</h2></div><button><Icon name="plus" size={16} /> Добавить</button></div>
    <div className="journal-list">
      <article><IconTile name="heart" color={colors.pink} /><div><span>ВОЛОНТЁРСТВО</span><h3>Green City Almaty</h3><p>48 часов · 6 месяцев</p></div><b>6/10</b></article>
      <article><IconTile name="code" color={colors.purple} /><div><span>ЛИЧНЫЙ ПРОЕКТ</span><h3>StudyMate App</h3><p>82 часа · лидер команды</p></div><b className="high">8/10</b></article>
      <article><IconTile name="trophy" color={colors.yellow} /><div><span>ОЛИМПИАДА</span><h3>Республиканская по IT</h3><p>Финалист · 2025</p></div><b className="high">8/10</b></article>
    </div>
    <button className="outline-button" onClick={openCheck}><Icon name="target" /> Проверить ценность активности</button>
  </main>;
}

function Mentor() {
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const send = () => { if (input.trim()) { setMessages((m) => [...m, input.trim()]); setInput(""); } };
  return <main className="page mentor-page with-nav">
    <div className="mentor-header"><div className="mentor-avatar"><Icon name="spark" /></div><div><h1>Qadam Ментор</h1><p><i /> Онлайн · знает твою цель</p></div><button><Icon name="book" /></button></div>
    <div className="date-divider"><span>Сегодня</span></div>
    <div className="chat-flow">
      <div className="user-message">Помоги описать моё волонтёрство в Green City для Common App</div>
      <div className="typing-label"><span className="tiny-avatar"><Icon name="spark" size={14} /></span>Qadam Ментор</div>
      <div className="ai-message"><p>Конечно. Я усилил твою роль и добавил измеримый результат:</p>
        <article className="description-card"><div className="description-top"><span>COMMON APP · ACTIVITY</span><div className="char-ring"><strong>114</strong><small>/150</small></div></div>
          <blockquote>Led a 12-student volunteer team in weekly city cleanups, coordinating 8 events and engaging 200+ residents in sustainable practices.</blockquote>
          <div className="description-actions"><button><Icon name="copy" size={17} /> Скопировать</button><button><Icon name="spark" size={17} /> Усилить</button></div>
        </article>
        <div className="mentor-tip"><Icon name="target" size={19} /><p><b>Почему это работает:</b> показывает лидерство, регулярность и реальный масштаб.</p></div>
      </div>
      {messages.map((message, i) => <div className="user-message" key={i}>{message}</div>)}
    </div>
    <div className="chat-input"><button><Icon name="plus" /></button><input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Спроси ментора..." /><button className="send" onClick={send}><Icon name="send" size={19} /></button></div>
  </main>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("onboarding");
  const previous = screen === "check" ? "journal" : screen;
  return <div className="app-shell">
    {screen === "onboarding" && <Onboarding done={() => setScreen("home")} />}
    {screen === "home" && <Home />}
    {screen === "opportunities" && <Opportunities openCheck={() => setScreen("check")} />}
    {screen === "check" && <CheckScreen back={() => setScreen(previous === "check" ? "journal" : previous)} />}
    {screen === "journal" && <Journal openCheck={() => setScreen("check")} />}
    {screen === "mentor" && <Mentor />}
    {screen !== "onboarding" && <BottomNav screen={screen} setScreen={setScreen} />}
  </div>;
}
