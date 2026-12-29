import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  FileBadge,
  Minus,
  Plus,
  ChevronUp,
  ChevronDown,
  MoveUpRight,
} from "lucide-react";
import catalogData from "./catalog.json";
import doctorsData from "./doctors.json";
import faqData from "./faq.json";
import "./styles.css";
import "./mobile.css";
type Service = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  price: number;
  image: string;
};
type Category = {
  id: string;
  name: string;
  title: string;
  services: Service[];
};
const local = (catalogData as { categories: Category[] }).categories;
const api = (import.meta.env.VITE_API_URL || "http://127.0.0.1:3001").replace(
  /\/+$/,
  "",
);
function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Емаль — на головну">
      емаль<sup>+</sup>
    </a>
  );
}
function Hero() {
  const ref = useRef<HTMLElement>(null),
    [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (
          !ref.current ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          setP(0);
          return;
        }
        const r = ref.current.getBoundingClientRect();
        setP(
          Math.max(
            0,
            Math.min(1, -r.top / Math.max(1, r.height - innerHeight)),
          ),
        );
      });
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);
  const objects = [
      ["spatula.png", 7, 38, 54, 28, 0.85, "float-a"],
      ["tweezers.png", 94, 36, 56, 28, 0.9, "float-b"],
      ["braces.png", 27, 72, 43, -18, 1, "float-a"],
      ["clamp.png", 32, 28, 23, -24, 0.9, "float-b"],
      ["impression-tray.png", 79, 66, 46, 22, 1, "float-a"],
    ] as const,
    r = Math.max(0, Math.min(1, (p - 0.4) / 0.35));
  return (
    <section id="top" ref={ref} className="hero">
      <div className="scene">
        <header className="header wrap">
          <Logo />
          <nav>
            <a href="#services">Послуги</a>
            <a href="#about">Про нас</a>
            <a href="#doctors">Лікарі</a>
            <a href="#location">Контакти</a>
          </nav>
          <a className="book" href="#appointment">
            Записатися <MoveUpRight size={18} />
          </a>
        </header>
        <div className="objects" aria-hidden="true">
          {objects.map(([file, x, y, w, rot, op, anim]) => (
            <img
              key={file}
              className={anim}
              src={"/images/instruments/" + file}
              alt=""
              fetchPriority="high"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `min(${w}vw,500px,calc(${w} * var(--object-svh, 100svh)))`,
                opacity: op * (1 - Math.max(0, Math.min(1, (p - 0.45) / 0.35))),
                transform: `translate(-50%,-50%) translate(${(x < 50 ? -1 : 1) * p * 130}vw,${p * 75}vh) scale(${1 + p * 3.5}) rotate(${rot + p * 12}deg)`,
              }}
            />
          ))}
        </div>
        <h1
          style={{
            transform: `translateY(calc(-50% - ${p} * var(--hero-lift, 30svh))) scale(${1 - p * 0.34})`,
          }}
        >
          ЕМАЛЬ
        </h1>
        <div
          className="slogan"
          style={{
            opacity: r,
            transform: `translateY(${(1 - r) * 40}px)`,
            visibility: r === 0 ? "hidden" : "visible",
          }}
        >
          <h2>
            Здоров’я починається
            <br />с <span>усмішки</span>
          </h2>
          <p>
            Турбота про зуби.
            <br />
            Увага до людини.{" "}
            <a href="#services">
              <ArrowDownRight />
            </a>
          </p>
        </div>
        <div className={"hero-bottom wrap" + (p < 0.45 ? " on-dark" : "")}>
          <a href="#services">
            <span>
              <ArrowDown size={18} />
            </span>
            <small>
              {p >= 0.5 ? "Знайдемо вашу усмішку" : "Гортайте. Усміхайтеся."}
            </small>
          </a>
          <small>
            Ваші зуби —<br />у центрі уваги
          </small>
        </div>
        <div className="progress" style={{ transform: `scaleX(${p})` }} />
      </div>
    </section>
  );
}
function Wheel({
  services,
  onPick,
  index,
}: {
  services: Service[];
  onPick: (n: number) => void;
  index: number;
}) {
  const sum = useRef(0),
    last = useRef(0),
    start = useRef(0);
  const step = (d: number) =>
    onPick(Math.max(0, Math.min(services.length - 1, index + d)));
  return (
    <div
      className="wheel"
      role="region"
      aria-label="Вибір послуги"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") step(1);
        if (e.key === "ArrowUp") step(-1);
        if (e.key === "Home") onPick(0);
        if (e.key === "End") onPick(services.length - 1);
      }}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        sum.current += e.deltaY;
        if (Math.abs(sum.current) > 36 && Date.now() - last.current > 320) {
          step(sum.current > 0 ? 1 : -1);
          sum.current = 0;
          last.current = Date.now();
        }
      }}
      onPointerDown={(e) => {
        start.current = e.clientY;
      }}
      onPointerUp={(e) => {
        const dy = e.clientY - start.current;
        if (Math.abs(dy) > 32) step(dy < 0 ? 1 : -1);
      }}
    >
      <div className="dial" style={{ transform: `rotate(${-index * 24}deg)` }}>
        <div className="ticks">
          {Array.from({ length: 72 }, (_, i) => (
            <i
              key={i}
              style={{
                transform: `rotate(${i * 5}deg)`,
                height: i % 3 === 0 ? 20 : 12,
              }}
            />
          ))}
        </div>
      </div>
      <div
        className="wheel-list"
        role="listbox"
        aria-label="Послуги"
        aria-activedescendant={"option-" + index}
      >
        {services.map((s, i) => {
          const offset = i - index;
          return (
            <button
              id={"option-" + i}
              role="option"
              aria-selected={i === index}
              key={s.id}
              className={i === index ? "wheel-option active" : "wheel-option"}
              style={{
                transform: `translate3d(calc(var(--option-shift) * ${-Math.abs(offset)}),calc(var(--option-step) * ${offset}),0) rotate(${offset * 4}deg)`,
                opacity:
                  Math.abs(offset) > 2 ? 0 : Math.abs(offset) === 2 ? 0.38 : 1,
                visibility: Math.abs(offset) > 2 ? "hidden" : "visible",
              }}
              onClick={() => onPick(i)}
            >
              {s.shortName}
              {i === index && <ArrowUpRight size={20} />}
            </button>
          );
        })}
      </div>
      <div className="wheel-controls">
        <button
          disabled={index === 0}
          onClick={() => step(-1)}
          aria-label="Попередня послуга"
        >
          <ChevronUp />
        </button>
        <small>
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(services.length).padStart(2, "0")}
        </small>
        <button
          disabled={index === services.length - 1}
          onClick={() => step(1)}
          aria-label="Наступна послуга"
        >
          <ChevronDown />
        </button>
      </div>
      <small className="wheel-hint">
        {services.length === 1
          ? "Одна мета — гармонійна усмішка"
          : "Прокрутіть, щоб обрати послугу"}
      </small>
    </div>
  );
}
function Services() {
  const [cats, setCats] = useState(local),
    [offline, setOffline] = useState(false),
    [ci, setCi] = useState(0),
    [si, setSi] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch(api + "/api/catalog")
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => {
          if (
            alive &&
            Array.isArray(d.categories) &&
            d.categories.length === 7 &&
            d.categories.every((c: Category) => c.services?.length)
          ) {
            setCats(d.categories);
            setOffline(false);
          }
        })
        .catch(() => alive && setOffline(true));
    load();
    const channel =
      "BroadcastChannel" in window
        ? new BroadcastChannel("emal-content")
        : null;
    channel?.addEventListener("message", load);
    addEventListener("focus", load);
    return () => {
      alive = false;
      channel?.close();
      removeEventListener("focus", load);
    };
  }, []);
  const cat = cats[ci],
    service = cat.services[si];
  return (
    <section id="services" className="section wrap">
      <div className="eyebrow">
        <span>
          <b>＋</b> Турбота в деталях
        </span>
        <span>02 / Послуги</span>
      </div>
      <div className="service-heading">
        <h2 className="title">
          Усе для вашої
          <br />
          <span>усмішки</span>
          <b>.</b>
        </h2>
        <p>
          Від першого знайомства
          <br />
          до нової звички усміхатися.
          <br />
          <span>Оберіть те, що потрібно вам.</span>
        </p>
      </div>
      <div className="tabs" role="tablist">
        {cats.map((c, i) => (
          <button
            role="tab"
            aria-selected={ci === i}
            tabIndex={ci === i ? 0 : -1}
            className={ci === i ? "selected" : ""}
            key={c.id}
            onClick={() => {
              setCi(i);
              setSi(0);
            }}
            onKeyDown={(e) => {
              let n = i;
              if (e.key === "ArrowRight") n = (i + 1) % cats.length;
              else if (e.key === "ArrowLeft")
                n = (i + cats.length - 1) % cats.length;
              else if (e.key === "Home") n = 0;
              else if (e.key === "End") n = cats.length - 1;
              else return;
              e.preventDefault();
              setCi(n);
              setSi(0);
              (
                e.currentTarget.parentElement?.children[n] as HTMLElement
              )?.focus();
            }}
          >
            <small>{String(i + 1).padStart(2, "0")}</small>
            {c.name}
            <sup>{c.services.length}</sup>
          </button>
        ))}
      </div>
      <div className="catalog">
        <Wheel services={cat.services} index={si} onPick={setSi} />
        <article className="service-card" key={service.id}>
          <div className="service-image">
            <span className="corner a" />
            <span className="corner b" />
            <img src={service.image} alt={service.name} />
            <small>
              Емаль / {String(ci + 1).padStart(2, "0")}.
              {String(si + 1).padStart(2, "0")}
            </small>
          </div>
          <div className="service-meta">
            {cat.title}
            <span>
              {String(si + 1).padStart(2, "0")} —{" "}
              {String(cat.services.length).padStart(2, "0")}
            </span>
          </div>
          <h3>{service.name}</h3>
          <p>{service.description}</p>
          <div className="price">
            від {new Intl.NumberFormat("uk-UA").format(service.price)} ₴
            <small>
              {service.id === "implant"
                ? "за встановлення імплантата"
                : service.id === "braces"
                  ? "за одну щелепу"
                  : "за послугу"}
            </small>
          </div>
        </article>
      </div>
      <div className="catalog-foot">
        <span>Краса усмішки починається зі здоров’я</span>
        <span>
          Ціни демонстраційні. Остаточна вартість визначається після огляду.
          {offline && " Показано збережену версію каталогу."}
        </span>
      </div>
    </section>
  );
}
function About() {
  return (
    <section id="about" className="dark section wrap">
      <div className="eyebrow">
        <span>
          <b>＋</b> Про нас
        </span>
        <span>03 / Емаль</span>
      </div>
      <div className="two">
        <div>
          <h2 className="title">
            Тут вас
            <br />
            <em>почують.</em>
          </h2>
          <p>
            Стоматологія починається
            <br />з довіри, а не з крісла.
          </p>
          <a className="line-link" href="#doctors">
            Познайомитися з командою <ArrowDownRight />
          </a>
        </div>
        <div>
          <p className="lead">
            «ЕМАЛЬ» — місце, де можна спокійно поставити запитання, розібратися
            в лікуванні та обрати свій наступний крок.
          </p>
          <p className="muted-light">
            Для нас важливо ставитися до людини так само уважно, як до кожного
            зуба. Без складних слів там, де можна пояснити просто. З чітким
            планом, повагою до вашого часу та турботою про те, як ви
            почуваєтеся.
          </p>
          {[
            [
              "Спочатку слухаємо",
              "Ваші відчуття та побажання — відправна точка для розмови про лікування.",
            ],
            [
              "Пояснюємо по суті",
              "Обговорюємо варіанти, послідовність і вартість до початку роботи.",
            ],
            [
              "Думаємо про майбутнє",
              "Приділяємо увагу збереженню зубів і звичкам, які допомагають їм залишатися здоровими.",
            ],
          ].map(([a, b], i) => (
            <div className="principle" key={a}>
              <small>0{i + 1}</small>
              <strong>{a}</strong>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Certificates() {
  return (
    <section id="certificates" className="section wrap">
      <div className="eyebrow">
        <span>
          <b>＋</b> Грамоти та документи
        </span>
        <span>04 / Емаль</span>
      </div>
      <div className="service-heading">
        <h2 className="title">
          За турботою —<br />
          <span>знання</span>
        </h2>
        <p>Тут з’являться документи про освіту фахівців і грамоти клініки.</p>
      </div>
      <div className="certs">
        {[
          "Дипломи фахівців",
          "Підвищення кваліфікації",
          "Грамоти та нагороди",
        ].map((x, i) => (
          <div className="cert-wrap" key={x}>
            <div className={"paper p" + i}>
              <small>Емаль / 0{i + 1}</small>
              <FileBadge size={40} strokeWidth={1} />
              <strong>
                Тут буде
                <br />
                документ
              </strong>
              <i />
              <i />
              <i />
              <small>Зображення-заглушка</small>
            </div>
            <b>{x}</b>
            <small>
              {
                [
                  "Базова освіта",
                  "Навчання та професійний розвиток",
                  "Професійне визнання",
                ][i]
              }
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}
function Portrait({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((x) => x[0])
    .join("");
  return (
    <svg
      className="portrait"
      viewBox="0 0 400 500"
      role="img"
      aria-label="Фото лікаря"
    >
      <rect width="400" height="500" fill="#E5E7E9" />
      <text x="24" y="36" fontSize="12" fill="#777">
        Емаль / 01
      </text>
      <text x="270" y="96" fontSize="72" fill="#CBD0D5" opacity=".5">
        {initials}
      </text>
      <ellipse cx="200" cy="190" rx="65" ry="78" fill="#CBD0D5" />
      <path d="M70 500c8-124 46-184 130-184s122 60 130 184" fill="#CBD0D5" />
      <text x="300" y="475" fontSize="13" fill="#777">
        Фото лікаря
      </text>
    </svg>
  );
}
function Doctors() {
  const [items, setItems] = useState<typeof doctorsData.items>([]),
    [status, setStatus] = useState("loading");
  const load = () => {
    setStatus("loading");
    fetch(api + "/api/doctors")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setItems(d.items);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };
  useEffect(() => {
    load();
  }, []);
  return (
    <section id="doctors" className="section wrap">
      <div className="eyebrow">
        <span>
          <b>＋</b> Наші лікарі
        </span>
        <span>05 / Емаль</span>
      </div>
      <div className="service-heading">
        <h2 className="title">
          Уважні люди.
          <br />
          <span>Точна робота.</span>
        </h2>
        <p>
          Знайомство з лікарем — перший крок
          <br />
          до спокійного лікування.
        </p>
      </div>
      {status === "loading" ? (
        <p>Знайомимося з командою…</p>
      ) : status === "error" ? (
        <p>
          Не вдалося завантажити лікарів.{" "}
          <button onClick={load}>Повторити</button>
        </p>
      ) : items.length === 0 ? (
        <p>Інформація про фахівців незабаром з’явиться</p>
      ) : (
        <div className="doctors">
          {items.map((d) => (
            <article key={d.id}>
              <Portrait name={d.firstName + " " + d.lastName} />
              <p className="specialty">
                {d.specialty} · {d.experience}{" "}
                {new Intl.PluralRules("uk-UA").select(d.experience) === "one"
                  ? "год"
                  : new Intl.PluralRules("uk-UA").select(d.experience) === "few"
                    ? "роки"
                    : "років"}
              </p>
              <h3>
                {d.firstName}
                <br />
                {d.lastName}
              </h3>
              <p>{d.note}</p>
              <a className="line-link" href="#appointment">
                Записатися <ArrowUpRight />
              </a>
            </article>
          ))}
        </div>
      )}
      <small className="note">
        Замість фотографій використовуються зображення-заглушки.
      </small>
    </section>
  );
}
function Map() {
  return (
    <div className="map">
      <svg
        viewBox="0 0 700 520"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Схема-заглушка"
      >
        <rect width="700" height="520" fill="#E4E6E7" />
        <path
          d="M-20 110L720 250M40 540L440-20M510-20L290 540"
          stroke="white"
          strokeWidth="38"
        />
        <path
          d="M-20 110L720 250M40 540L440-20M510-20L290 540"
          stroke="#C9CDCF"
          strokeWidth="2"
        />
        <path
          d="M60 90h170v110H60zm290 160h220v160H350zM480 50h120v105H480z"
          fill="#D5D9DA"
        />
        <ellipse cx="500" cy="375" rx="85" ry="48" fill="#C8D3C9" />
        <path
          d="M120 100L325 260L405 320"
          stroke="#2D9FFD"
          strokeWidth="4"
          strokeDasharray="8 8"
          fill="none"
        />
        <text x="35" y="40">
          Київ / схема району
        </text>
        <text x="470" y="470">
          Схема-заглушка
        </text>
        <text x="50" y="330" transform="rotate(-70 50 330)">
          вул. Трубецька
        </text>
        <text x="530" y="110" transform="rotate(10 530 110)">
          вул. Усачівська
        </text>
        <text x="470" y="400">
          Сквер
        </text>
      </svg>
      <div className="map-pin">э</div>
      <span className="map-label">Ви поруч з усмішкою</span>
    </div>
  );
}
function LocationSection() {
  const addr = "Київ, вул. Усачівська, 18, буд. 2";
  return (
    <section id="location" className="section wrap">
      <div className="eyebrow">
        <span>
          <b>＋</b> Де нас знайти
        </span>
        <span>06 / Емаль</span>
      </div>
      <div className="location">
        <div>
          <h2 className="title">
            Усмішка
            <br />
            <span>ближче.</span>
          </h2>
          <p className="address">
            Київ,
            <br />
            вул. Усачівська, 18, буд. 2
          </p>
          <div className="hours">
            <span>
              Понеділок — субота<strong>09:00 — 21:00</strong>
            </span>
            <span>
              Неділя<strong>10:00 — 18:00</strong>
            </span>
          </div>
          <a
            className="line-link"
            target="_blank"
            rel="noreferrer"
            href={"https://yandex.ru/maps/?text=" + encodeURIComponent(addr)}
          >
            Відкрити в Google Maps <ArrowUpRight />
          </a>
          <small>
            Адреса та розклад вигадані для демонстрації. Схема не призначена для
            навігації.
          </small>
        </div>
        <Map />
      </div>
    </section>
  );
}
function MoscowToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
function Appointment() {
  const [success, setSuccess] = useState(""),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState<Record<string, string>>({}),
    [requestId, setRequestId] = useState("");
  const form = useRef<HTMLFormElement>(null),
    dataRef = useRef("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget),
      name = String(fd.get("name") || "").trim(),
      digits = String(fd.get("phone") || "").replace(/\D/g, ""),
      date = String(fd.get("date") || ""),
      directionId = String(fd.get("directionId") || ""),
      consent = fd.get("consent") === "on",
      next: Record<string, string> = {};
    if (name.length < 2) next.name = "Вкажіть ім’я — не менше двох літер";
    if (digits.length !== 12 || !digits.startsWith("380"))
      next.phone = "Введіть телефон у форматі +380 (99) 123-45-67";
    if (
      date &&
      (date < MoscowToday() ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date)
    )
      next.date = "Оберіть сьогоднішню або майбутню дату";
    if (!consent) next.consent = "Підтвердьте згоду, щоб залишити заявку";
    setErr(next);
    if (Object.keys(next).length) {
      form.current
        ?.querySelector<HTMLElement>('[name="' + Object.keys(next)[0] + '"]')
        ?.focus();
      return;
    }
    const body = {
      requestId: requestId || crypto.randomUUID(),
      name,
      phone: "+380" + digits.slice(3),
      directionId,
      preferredDate: date || "",
      consent: true,
    };
    const serial = JSON.stringify({ ...body, requestId: "" });
    if (dataRef.current !== serial) {
      body.requestId = crypto.randomUUID();
      dataRef.current = serial;
      setRequestId(body.requestId);
    } else body.requestId = requestId || body.requestId;
    setBusy(true);
    try {
      const controller = new AbortController(),
        timer = setTimeout(() => controller.abort(), 15000);
      const r = await fetch(api + "/api/appointments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const result = await r.json();
      if (!r.ok || result.status !== "received" || !result.id)
        throw Error(result.message || "Не вдалося зберегти заявку");
      setRequestId(result.id);
      setSuccess(result.id);
    } catch (x) {
      setErr({
        form:
          x instanceof Error ? x.message : "Помилка мережі. Спробуйте ще раз.",
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="appointment" className="appointment">
      <div className="appointment-info wrap">
        <div className="eyebrow">
          <span>
            <b>＋</b> Запис на прийом
          </span>
          <span>07 / Емаль</span>
        </div>
        <h2 className="title">
          Перший крок —<br />
          <span>познайомитися.</span>
        </h2>
        <p>
          Залиште ім’я та телефон. Ми обговоримо, що вас турбує, допоможемо
          зорієнтуватися та підберемо зручний час для візиту.
        </p>
        <hr />
        <p>Спокійно. Зрозуміло. З увагою до вас.</p>
        <small>
          Демонстраційний запис: заявка зберігається на сайті, реальний прийом
          не бронюється.
        </small>
      </div>
      <div className="form-side wrap">
        {success ? (
          <div className="success">
            <span>
              <Check />
            </span>
            <h2>Заявку збережено</h2>
            <p>
              Номер заявки
              <br />
              <b>{success.slice(0, 8).toUpperCase()}</b>
            </p>
            <p>
              Это демонстрационная запись. Реальный приём и звонок
              администратора не назначены.
            </p>
            <button
              onClick={() => {
                setSuccess("");
                setRequestId("");
                dataRef.current = "";
                setErr({});
                form.current?.reset();
              }}
            >
              Залишити ще одну заявку
            </button>
          </div>
        ) : (
          <form ref={form} noValidate onSubmit={submit} aria-busy={busy}>
            <h3>Почнімо</h3>
            <p>Достатньо кількох слів про себе</p>
            <fieldset disabled={busy}>
              <div className="fields">
                <label>
                  Ваше ім’я
                  <input
                    name="name"
                    autoComplete="given-name"
                    placeholder="Як до вас звертатися"
                    maxLength={80}
                    required
                    aria-invalid={!!err.name}
                  />
                  {err.name && <small role="alert">{err.name}</small>}
                </label>
                <label>
                  Телефон
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+380 (99) 123-45-67"
                    maxLength={25}
                    required
                    aria-invalid={!!err.phone}
                  />
                  {err.phone && <small role="alert">{err.phone}</small>}
                </label>
                <label>
                  Що вас цікавить <small>Необов’язково</small>
                  <select name="directionId">
                    <option value="">Потрібна консультація</option>
                    {local.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Зручна дата <small>Необов’язково</small>
                  <input
                    type="date"
                    name="date"
                    min={MoscowToday()}
                    aria-invalid={!!err.date}
                  />
                  {err.date && <small role="alert">{err.date}</small>}
                </label>
              </div>
              <label className="consent">
                <input type="checkbox" name="consent" />
                {
                  "Погоджуюся на обробку імені та телефону для зв’язку щодо заявки"
                }
                {err.consent && <small role="alert">{err.consent}</small>}
              </label>
              <button className="submit">
                {busy ? "Зберігаємо заявку…" : "Залишити заявку"}{" "}
                <ArrowUpRight />
              </button>
            </fieldset>
            {err.form && <p role="alert">{err.form}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="section wrap">
      <div className="eyebrow">
        <span>
          <b>＋</b> Поширені запитання
        </span>
        <span>08 / Емаль</span>
      </div>
      <div className="faq-grid">
        <div>
          <h2 className="title">
            Можна
            <br />
            <span>запитати.</span>
          </h2>
          <p>
            Відповідаємо на те, що важливо знати
            <br />
            до першого візиту.
          </p>
          <a className="line-link" href="#appointment">
            Обговорити своє питання <ArrowUpRight />
          </a>
        </div>
        <div className="questions">
          {faqData.questions.map((q, i) => (
            <div className="question" key={q.question}>
              <button
                aria-expanded={open === i}
                aria-controls={"answer-" + i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                <strong>{q.question}</strong>
                {open === i ? <Minus size={18} /> : <Plus size={18} />}
              </button>
              <div id={"answer-" + i} role="region" hidden={open !== i}>
                <p>{q.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Footer() {
  return (
    <footer className="footer wrap">
      <div className="footer-top">
        <Logo />
        <nav>
          {[
            ["Послуги", "#services"],
            ["Про нас", "#about"],
            ["Грамоти", "#certificates"],
            ["Лікарі", "#doctors"],
            ["Контакти", "#location"],
            ["Запис", "#appointment"],
            ["Запитання", "#faq"],
          ].map(([n, h]) => (
            <a href={h} key={h}>
              {n}
            </a>
          ))}
        </nav>
        <a href="#top">
          Вгору <ArrowUp />
        </a>
      </div>
      <div className="footer-bottom">
        <span>Емаль / Здоров’я починається з усмішки</span>
        <span>
          Демонстрационный сайт. Сведения о врачах, адресе и стоимости
          вымышлены. Изображения документов и портретов — заглушки.
        </span>
      </div>
    </footer>
  );
}
function Admin() {
  const [logged, setLogged] = useState(false),
    [tab, setTab] = useState(
      new URLSearchParams(location.search).get("tab") || "appointments",
    ),
    [user, setUser] = useState("");
  return (
    <main className="admin">
      <aside>
        <Logo />
        <h2>Керування клінікою</h2>
        <p>Заявки, ціни та команда — в одному місці.</p>
        {["appointments", "prices", "doctors"].map((t, i) => (
          <button
            className={tab === t ? "active" : ""}
            onClick={() => {
              setTab(t);
              history.replaceState(null, "", "/admin?tab=" + t);
            }}
            key={t}
          >
            {["Заявки", "Ціни", "Лікарі"][i]}
          </button>
        ))}
        <a href="/">Відкрити сайт</a>
      </aside>
      <div className="admin-content">
        {!logged ? (
          <form
            className="login"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              try {
                const r = await fetch(api + "/api/admin/login", {
                  method: "POST",
                  credentials: "include",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({
                    username: fd.get("username"),
                    password: fd.get("password"),
                  }),
                });
                const d = await r.json();
                if (!r.ok) throw Error(d.message);
                setUser(d.username || String(fd.get("username")));
                setLogged(true);
              } catch (x) {
                alert(x instanceof Error ? x.message : "Помилка входу");
              }
            }}
          >
            <Logo />
            <h2>Керування клінікою</h2>
            <p>Заявки, ціни та команда — в одному місці.</p>
            <label>
              Логін
              <input name="username" />
            </label>
            <label>
              Пароль
              <input type="password" name="password" />
            </label>
            <button>
              Увійти <ArrowUpRight />
            </button>
            <small>Доступ лише для працівників клініки</small>
          </form>
        ) : (
          <div>
            <h1>
              {tab === "appointments"
                ? "Заявки"
                : tab === "prices"
                  ? "Ціни"
                  : "Лікарі"}
            </h1>
            <small>{user}</small>
            <p>Панель керування</p>
            <button
              onClick={() => {
                fetch(api + "/api/admin/logout", {
                  method: "POST",
                  credentials: "include",
                });
                setLogged(false);
              }}
            >
              Вийти
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
function App() {
  return location.pathname.startsWith("/admin") ? (
    <Admin />
  ) : (
    <>
      <a className="skip" href="#services">
        Перейти до послуг
      </a>
      <Hero />
      <main>
        <Services />
        <About />
        <Certificates />
        <Doctors />
        <LocationSection />
        <Appointment />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
