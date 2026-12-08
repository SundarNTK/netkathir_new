// Correct answers for questions that are not about the company: the clock, the calendar, and simple arithmetic.
// Anything that would need a live feed (weather, news, exchange rates) is refused rather than guessed.

const ZONES: [RegExp, string, string][] = [
  [/\b(india|puducherry|chennai|delhi|mumbai|kolkata|ist)\b/, "Asia/Kolkata", "India"],
  [/\b(dubai|uae|emirates|abu dhabi)\b/, "Asia/Dubai", "Dubai"],
  [/\b(oman|muscat)\b/, "Asia/Muscat", "Oman"],
  [/\b(london|uk|britain)\b/, "Europe/London", "London"],
  [/\b(new york|usa|america)\b/, "America/New_York", "New York"],
  [/\b(singapore)\b/, "Asia/Singapore", "Singapore"],
  [/\b(malaysia|kuala lumpur)\b/, "Asia/Kuala_Lumpur", "Malaysia"],
  [/\b(australia|sydney)\b/, "Australia/Sydney", "Sydney"],
];

const PROJECT = /\b(project|erp|crm|app|apps|develop|build|deliver|timeline|software|website|price|cost|quote|take|long|service|product)\b/;

function clean(raw: string) {
  return raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/\btym\b/g, "time")
    .replace(/[?!.,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function when(timeZone: string) {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(now);
  const date = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
  const month = new Intl.DateTimeFormat("en-GB", { timeZone, month: "long" }).format(now);
  const year = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric" }).format(now);
  const day = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long" }).format(now);
  return { time, date, month, year, day };
}

function asksClock(t: string) {
  if (PROJECT.test(t) || /\b(open|close|closing|office|working|hours|timing|available|reply)\b/.test(t) || !/\btime\b/.test(t)) return false;
  return t.split(" ").length <= 8 && /\b(time|what|whats|tell|now|current|clock)\b/.test(t);
}

function clock(t: string) {
  const place = ZONES.find(([re]) => re.test(t));
  if (place) {
    const w = when(place[1]);
    return `It's ${w.time} in ${place[2]} (${w.date}).`;
  }
  const india = when("Asia/Kolkata");
  const dubai = when("Asia/Dubai");
  return `It's ${india.time} in India (${india.date}). In Dubai it is ${dubai.time}.`;
}

function calendar(t: string): string | null {
  if (PROJECT.test(t)) return null;
  const india = when("Asia/Kolkata");
  if (/^(what day is (it|today)|what is the day( today)?|which day is (it|today)|what day|today s day)$/.test(t)) return `Today is ${india.day}.`;
  if (/^(what month is (it|this)|what is the month|which month|this month)$/.test(t)) return `This month is ${india.month}.`;
  if (/^(what year is (it|this)|what is the year|which year|what year|this year)$/.test(t)) return `This year is ${india.year}.`;
  if (/^(what is (the |today s |todays )?date|whats the date|today s date|todays date|current date|date today|what is today|today|date)$/.test(t))
    return `Today is ${india.date} in India.`;
  return null;
}

const COUNTS: [RegExp, string][] = [
  [/^(how many days (are there )?in a week|days in a week)$/, "There are 7 days in a week."],
  [/^(how many hours (are there )?in a day|hours in a day)$/, "There are 24 hours in a day."],
  [/^(how many minutes (are there )?in an hour|minutes in an hour|minutes in 1 hour)$/, "There are 60 minutes in an hour."],
  [/^(how many seconds (are there )?in a minute|seconds in a minute)$/, "There are 60 seconds in a minute."],
  [/^(how many months (are there )?in a year|months in a year)$/, "There are 12 months in a year."],
  [/^(how many days (are there )?in a year|days in a year)$/, "A normal year has 365 days. A leap year has 366."],
  [/^(how many days (are there )?in february|days in february)$/, "February has 28 days, and 29 days in a leap year."],
  [/^(what is a leap year|whats a leap year)$/, "A leap year has 366 days, so February has 29. A year is a leap year when it is divisible by 4, except century years, which must be divisible by 400."],
];

function pretty(n: number) {
  if (!Number.isFinite(n)) return null;
  const rounded = Math.round(n * 10000) / 10000;
  return String(rounded);
}

function temperature(t: string): string | null {
  const m = t.match(/^(?:what is |whats |convert |calculate )?(-?\d+(?:\.\d+)?) ?(?:degrees? )?(celsius|fahrenheit|c|f) (?:to|in|into) (?:degrees? )?(celsius|fahrenheit|c|f)$/);
  if (!m) return null;
  const n = Number(m[1]);
  const from = m[2].startsWith("c") ? "c" : "f";
  const to = m[3].startsWith("c") ? "c" : "f";
  if (from === to) return `${n}°${from.toUpperCase()} is ${n}°${to.toUpperCase()}.`;
  const value = from === "c" ? (n * 9) / 5 + 32 : ((n - 32) * 5) / 9;
  const shown = pretty(value);
  if (shown === null) return null;
  return `${n}°${from.toUpperCase()} is ${shown}°${to.toUpperCase()}.`;
}

function unitKind(name: string) {
  if (/^(km|kilometer|kilometers|kilometre|kilometres)$/.test(name)) return "km";
  if (/^(mile|miles|mi)$/.test(name)) return "mi";
  if (/^(kg|kilogram|kilograms)$/.test(name)) return "kg";
  if (/^(pound|pounds|lb|lbs)$/.test(name)) return "lb";
  if (/^(meter|meters|metre|metres|m)$/.test(name)) return "m";
  if (/^(foot|feet|ft)$/.test(name)) return "ft";
  return "";
}

const FACTOR: Record<string, [number, string]> = {
  "km>mi": [0.621371, "miles"],
  "mi>km": [1.60934, "km"],
  "kg>lb": [2.20462, "pounds"],
  "lb>kg": [0.453592, "kg"],
  "m>ft": [3.28084, "feet"],
  "ft>m": [0.3048, "meters"],
};

function measure(t: string): string | null {
  const m = t.match(/^(?:what is |whats |convert |calculate )?(\d+(?:\.\d+)?) ?(km|kilometer|kilometers|kilometre|kilometres|mile|miles|mi|kg|kilogram|kilograms|pound|pounds|lb|lbs|meter|meters|metre|metres|m|foot|feet|ft) (?:to|in|into) (km|kilometer|kilometers|kilometre|kilometres|mile|miles|mi|kg|kilogram|kilograms|pound|pounds|lb|lbs|meter|meters|metre|metres|m|foot|feet|ft)$/);
  if (!m) return null;
  const from = unitKind(m[2]);
  const to = unitKind(m[3]);
  if (!from || !to || from === to) return null;
  const pair = FACTOR[`${from}>${to}`];
  if (!pair) return null;
  const shown = pretty(Number(m[1]) * pair[0]);
  if (shown === null) return null;
  return `${m[1]} ${m[2]} is ${shown} ${pair[1]}.`;
}

function evaluate(input: string): number | null {
  const s = input.replace(/\s+/g, "");
  if (!s || !/^[\d.+\-*/%()]+$/.test(s)) return null;
  let i = 0;
  const peek = () => s[i];
  function parseExpr(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const right = parseTerm();
      if (right === null) return null;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }
  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (peek() === "*" || peek() === "/") {
      const op = s[i++];
      const right = parseFactor();
      if (right === null || (op === "/" && right === 0)) return null;
      left = op === "*" ? left * right : left / right;
    }
    return left;
  }
  function parseFactor(): number | null {
    if (peek() === "+") { i++; return parseFactor(); }
    if (peek() === "-") { i++; const v = parseFactor(); return v === null ? null : -v; }
    if (peek() === "(") {
      i++;
      const v = parseExpr();
      if (v === null || peek() !== ")") return null;
      i++;
      return v;
    }
    const start = i;
    while (i < s.length && /[\d.]/.test(s[i])) i++;
    if (start === i) return null;
    const n = Number(s.slice(start, i));
    if (Number.isNaN(n)) return null;
    if (peek() === "%") { i++; return n / 100; }
    return n;
  }
  const result = parseExpr();
  if (result === null || i !== s.length || !Number.isFinite(result)) return null;
  return result;
}

function math(t: string): string | null {
  const percent = t.match(/^(?:what is |whats |calculate |compute |how much is )?(\d+(?:\.\d+)?) ?(?:%|percent) (?:of|off) (\d+(?:\.\d+)?)$/);
  if (percent) {
    const shown = pretty((Number(percent[1]) / 100) * Number(percent[2]));
    return shown === null ? null : `${percent[1]}% of ${percent[2]} is ${shown}.`;
  }
  let expr = t.replace(/^(?:what is |whats |calculate |compute |solve |how much is )/, "");
  expr = expr
    .replace(/\bplus\b/g, "+")
    .replace(/\bminus\b/g, "-")
    .replace(/\b(times|multiplied by)\b/g, "*")
    .replace(/\bdivided by\b/g, "/");
  if (!/\d/.test(expr) || /[a-z]/.test(expr)) return null;
  const value = evaluate(expr);
  const shown = value === null ? null : pretty(value);
  if (shown === null) return null;
  return `${expr.replace(/\s+/g, " ").trim()} is ${shown}.`;
}

/** A correct answer for a general question, or null when this module should stay out of the way. */
export function generalAnswer(raw: string): string | null {
  const t = clean(raw);
  if (!t) return null;
  if (asksClock(t)) return clock(t);
  const dated = calendar(t);
  if (dated) return dated;
  for (const [re, reply] of COUNTS) if (re.test(t)) return reply;
  const degrees = temperature(t);
  if (degrees) return degrees;
  const units = measure(t);
  if (units) return units;
  const sum = math(t);
  if (sum) return sum;
  if (/^(what can you do|what do you know|what can you answer|how can you help|what are you able to do)$/.test(t))
    return "I can tell you the time and date, work out a simple sum, and answer questions about Netkathir: services, products, projects, offices, pricing and contact details.";
  if (/\b(weather|forecast|news|headline|stock price|bitcoin|crypto|gold rate|petrol price|exchange rate|dollar rate|election|prime minister|president)\b/.test(t))
    return "I don't have live news, weather or market rates, so I won't guess a figure. I can tell you the time and date, do a calculation, or answer questions about Netkathir.";
  return null;
}
