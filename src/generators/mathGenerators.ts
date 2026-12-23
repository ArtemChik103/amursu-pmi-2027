import type { TaskItem } from '../types';

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function fmtNum(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return String(rounded).replace('.', ',');
}

function makeAccept(n: number): string[] {
  const rounded = Math.round(n * 100) / 100;
  const s = String(rounded);
  return Array.from(new Set([s, s.replace('.', ','), s.replace(',', '.')]));
}

export interface GeneratorSpec {
  id: string;
  label: string;
  topicId: string;
  generate: (rng?: () => number) => TaskItem;
}

function uid(prefix: string, rng: () => number): string {
  return `${prefix}-${Math.floor(rng() * 1_000_000_000).toString(36)}`;
}

export const MATH_GENERATORS: GeneratorSpec[] = [
  {
    id: 'm-log-sum',
    label: 'Логарифмы (сумма и разность)',
    topicId: 'expr',
    generate(rng = Math.random) {
      const base = [2, 3, 4, 5][randInt(0, 3, rng)];
      const k1 = randInt(1, 3, rng);
      const k2 = randInt(1, 3, rng);
      const m = randInt(2, 5, rng);
      const a = Math.pow(base, k1) * m;
      const b = m;
      const c = Math.pow(base, k2);
      const ans = k1 + k2;
      return {
        id: uid('gen-mlog', rng),
        num: 0,
        subject: 'math',
        topicId: 'expr',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        kindLabel: 'Случайные числа',
        source: 'generated',
        text: String.raw`Вычислите $\log_{${base}} ${a} - \log_{${base}} ${b} + \log_{${base}} ${c}$.`,
        answer: String(ans),
        accept: [String(ans)],
        numericAnswer: ans,
        answerDisplay: String(ans),
        hint: String.raw`Сверни первые два логарифма в частное: $\log_a x - \log_a y = \log_a(x/y)$.`,
        solSteps: [
          String.raw`$\log_{${base}} \dfrac{${a}}{${b}} = \log_{${base}} ${Math.pow(base, k1)} = ${k1}$.`,
          String.raw`$\log_{${base}} ${c} = ${k2}$.`,
          String.raw`Сумма: $${k1} + ${k2} = ${ans}$.`,
        ],
      };
    },
  },
  {
    id: 'm-exp-eq',
    label: 'Показательное уравнение',
    topicId: 'eq',
    generate(rng = Math.random) {
      const base = [2, 3, 5][randInt(0, 2, rng)];
      const x = randInt(-3, 5, rng);
      const a = randInt(2, 4, rng);
      const b = randInt(-5, 5, rng);
      const rhsExp = a * x + b;
      const rhsDisplay =
        rhsExp >= 0 && rhsExp <= 4
          ? String(Math.pow(base, rhsExp))
          : `${base}^{${rhsExp}}`;
      const signB = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
      return {
        id: uid('gen-mexp', rng),
        num: 0,
        subject: 'math',
        topicId: 'eq',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Решите уравнение $${base}^{${a}x ${signB}} = ${rhsDisplay}$.`,
        answer: String(x),
        accept: [String(x)],
        numericAnswer: x,
        answerDisplay: String(x),
        hint: String.raw`Приведи правую часть к основанию $${base}$ и приравняй показатели.`,
        solSteps: [
          String.raw`Правая часть равна $${base}^{${rhsExp}}$.`,
          String.raw`$${a}x ${signB} = ${rhsExp} \Rightarrow ${a}x = ${a * x} \Rightarrow x = ${x}$.`,
        ],
      };
    },
  },
  {
    id: 'm-sqrt-eq',
    label: 'Иррациональное уравнение',
    topicId: 'eq',
    generate(rng = Math.random) {
      const x = randInt(1, 9, rng);
      const k = randInt(2, 5, rng);
      const r = randInt(2, 7, rng);
      const c = r * r - k * x;
      const signC = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      return {
        id: uid('gen-msqrt', rng),
        num: 0,
        subject: 'math',
        topicId: 'eq',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Решите уравнение $\sqrt{${k}x ${signC}} = ${r}$.`,
        answer: String(x),
        accept: [String(x)],
        numericAnswer: x,
        answerDisplay: String(x),
        solSteps: [
          String.raw`Возводим в квадрат: $${k}x ${signC} = ${r * r}$.`,
          String.raw`$${k}x = ${k * x} \Rightarrow x = ${x}$.`,
        ],
      };
    },
  },
  {
    id: 'm-parabola',
    label: 'Парабола по графику (с SVG)',
    topicId: 'func',
    generate(rng = Math.random) {
      const a = rng() < 0.5 ? 1 : -1;
      const x0 = randInt(-1, 3, rng);
      const y0 = a === 1 ? randInt(-3, -1, rng) : randInt(1, 3, rng);
      const xEval = x0 + randInt(2, 3, rng);
      const ans = a * (xEval - x0) ** 2 + y0;

      // Render crisp SVG parabola centered around x0 in [-3..6], y in [-4..5]
      const ox = 110;
      const oy = 110;
      const s = 22;
      const pts: string[] = [];
      for (let xi = x0 - 2.6; xi <= x0 + 2.6; xi += 0.2) {
        const yi = a * (xi - x0) ** 2 + y0;
        const px = ox + xi * s;
        const py = oy - yi * s;
        if (py >= 8 && py <= 178) {
          pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
        }
      }
      const vx = ox + x0 * s;
      const vy = oy - y0 * s;
      const yInt = a * (0 - x0) ** 2 + y0;
      const yIntPx = oy - yInt * s;
      const showInt = yIntPx >= 12 && yIntPx <= 172;
      const labelX = Math.max(4, Math.min(200, vx - 28));
      const labelY = Math.max(4, Math.min(186, a === 1 ? vy + 7 : vy - 22));
      const svg = `<svg viewBox="0 0 260 208" width="260" height="208" xmlns="http://www.w3.org/2000/svg">
        <rect width="260" height="208" fill="#ffffff"/>
        <g stroke="#e2e8f0" stroke-width="1">
          ${[-4,-3,-2,-1,0,1,2,3,4,5,6].map((i) => `<line x1="${ox+i*s}" y1="12" x2="${ox+i*s}" y2="184"/>`).join('')}
          ${[-3,-2,-1,0,1,2,3,4].map((j) => `<line x1="16" y1="${oy-j*s}" x2="246" y2="${oy-j*s}"/>`).join('')}
        </g>
        <line x1="16" y1="${oy}" x2="248" y2="${oy}" stroke="#334155" stroke-width="1.5"/>
        <polygon points="248,${oy} 241,${oy-4} 241,${oy+4}" fill="#334155"/>
        <line x1="${ox}" y1="186" x2="${ox}" y2="10" stroke="#334155" stroke-width="1.5"/>
        <polygon points="${ox},10 ${ox-4},17 ${ox+4},17" fill="#334155"/>
        <text x="242" y="${oy+14}" font-size="10" font-weight="bold" fill="#0f172a">x</text>
        <text x="${ox-12}" y="18" font-size="10" font-weight="bold" fill="#0f172a">y</text>
        <polyline points="${pts.join(' ')}" fill="none" stroke="#1d4ed8" stroke-width="2.4"/>
        <circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="3.6" fill="#dc2626"/>
        <rect x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" width="56" height="15" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="${(labelX+28).toFixed(1)}" y="${(labelY+11).toFixed(1)}" font-size="8.5" text-anchor="middle" fill="#b91c1c">V(${x0}; ${y0})</text>
        ${showInt ? `<circle cx="${ox}" cy="${yIntPx.toFixed(1)}" r="3.2" fill="#0f766e"/>` : ''}
      </svg>`;

      return {
        id: uid('gen-mparab', rng),
        num: 0,
        subject: 'math',
        topicId: 'func',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`На рисунке изображена парабола $f(x) = ${a === 1 ? '' : '-'}x^2 + bx + c$ (старший коэффициент $a = ${a}$) с вершиной $V(${x0};\, ${y0})$. Найдите $f(${xEval})$.`,
        svgCond: svg,
        svgCondCap: 'Сгенерированный график параболы',
        answer: String(ans),
        accept: [String(ans)],
        numericAnswer: ans,
        answerDisplay: String(ans),
        hint: String.raw`Запиши параболу через вершину: $f(x) = a(x - x_0)^2 + y_0$.`,
        solSteps: [
          String.raw`$f(x) = ${a === 1 ? '' : '-'}(x - (${x0}))^2 + (${y0})$.`,
          String.raw`$f(${xEval}) = ${a}\cdot(${xEval - x0})^2 + (${y0}) = ${a * (xEval - x0) ** 2 + y0}$.`,
        ],
      };
    },
  },
  {
    id: 'm-vectors',
    label: 'Скалярное произведение векторов',
    topicId: 'geom1',
    generate(rng = Math.random) {
      const x1 = randInt(-5, 6, rng);
      const y1 = randInt(-5, 6, rng);
      const z1 = randInt(-4, 4, rng);
      const x2 = randInt(-5, 6, rng);
      const y2 = randInt(-5, 6, rng);
      const z2 = randInt(-4, 4, rng);
      const ans = x1 * x2 + y1 * y2 + z1 * z2;
      return {
        id: uid('gen-mvec', rng),
        num: 0,
        subject: 'math',
        topicId: 'geom1',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Найдите скалярное произведение векторов $\vec{a} = (${x1};\, ${y1};\, ${z1})$ и $\vec{b} = (${x2};\, ${y2};\, ${z2})$.`,
        answer: String(ans),
        accept: [String(ans)],
        numericAnswer: ans,
        answerDisplay: String(ans),
        solSteps: [
          String.raw`$\vec{a}\cdot\vec{b} = (${x1})\cdot(${x2}) + (${y1})\cdot(${y2}) + (${z1})\cdot(${z2}) = ${x1 * x2} + (${y1 * y2}) + (${z1 * z2}) = ${ans}$.`,
        ],
      };
    },
  },
  {
    id: 'm-cylinder',
    label: 'Цилиндр: площадь полной поверхности',
    topicId: 'geom1',
    generate(rng = Math.random) {
      const r = randInt(2, 6, rng);
      const h = randInt(3, 9, rng);
      const sLat = 2 * r * h;
      const ans = sLat + 2 * r * r;
      return {
        id: uid('gen-mcyl', rng),
        num: 0,
        subject: 'math',
        topicId: 'geom1',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Площадь боковой поверхности цилиндра равна $${sLat}\pi$, высота равна $${h}$. Найдите площадь полной поверхности, делённую на $\pi$.`,
        answer: String(ans),
        accept: [String(ans)],
        numericAnswer: ans,
        answerDisplay: String(ans),
        solSteps: [
          String.raw`$2\pi r \cdot ${h} = ${sLat}\pi \Rightarrow r = ${r}$.`,
          String.raw`$S_{\text{полн}} = ${sLat}\pi + 2\pi\cdot ${r}^2 = ${ans}\pi \Rightarrow ${ans}$.`,
        ],
      };
    },
  },
  {
    id: 'm-deriv-tan',
    label: 'Производная и касательная',
    topicId: 'deriv',
    generate(rng = Math.random) {
      const a = randInt(1, 3, rng);
      const b = randInt(-6, 6, rng);
      const x0 = randInt(-2, 4, rng);
      const k = 2 * a * x0 + b;
      const signB = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
      return {
        id: uid('gen-mder', rng),
        num: 0,
        subject: 'math',
        topicId: 'deriv',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Найдите угловой коэффициент касательной к графику $f(x) = ${a === 1 ? '' : a}x^2 ${signB}x + 5$ в точке $x_0 = ${x0}$.`,
        answer: String(k),
        accept: [String(k)],
        numericAnswer: k,
        answerDisplay: String(k),
        solSteps: [
          String.raw`$f'(x) = ${2 * a}x ${signB}$.`,
          String.raw`$k = f'(${x0}) = ${2 * a}\cdot(${x0}) ${signB} = ${k}$.`,
        ],
      };
    },
  },
  {
    id: 'm-prob',
    label: 'Вероятность (билеты/выбор)',
    topicId: 'prob',
    generate(rng = Math.random) {
      const total = [20, 25, 40, 50][randInt(0, 3, rng)];
      const bad = randInt(1, Math.min(9, Math.floor(total / 3)), rng);
      const good = total - bad;
      const ans = good / total;
      return {
        id: uid('gen-mprob', rng),
        num: 0,
        subject: 'math',
        topicId: 'prob',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`На экзамене $${total}$ билетов, студент не выучил $${bad}$ из них. Найдите вероятность того, что достанется выученный билет.`,
        answer: fmtNum(ans),
        accept: makeAccept(ans),
        numericAnswer: ans,
        tolerance: 0.005,
        answerDisplay: fmtNum(ans),
        solSteps: [
          String.raw`Выученных: $${total} - ${bad} = ${good}$.`,
          String.raw`$P = \dfrac{${good}}{${total}} = ${fmtNum(ans)}$.`,
        ],
      };
    },
  },
  {
    id: 'm-mix',
    label: 'Смеси и растворы',
    topicId: 'word',
    generate(rng = Math.random) {
      const m1 = randInt(1, 5, rng);
      const m2 = randInt(1, 5, rng);
      const p1 = randInt(1, 4, rng) * 10;
      const p2 = randInt(2, 6, rng) * 10;
      const ans = Math.round(((m1 * p1 + m2 * p2) / (m1 + m2)) * 100) / 100;
      return {
        id: uid('gen-mmix', rng),
        num: 0,
        subject: 'math',
        topicId: 'word',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Смешали $${m1}\text{ кг}$ $${p1}\%$-го и $${m2}\text{ кг}$ $${p2}\%$-го раствора соли. Найдите концентрацию смеси в процентах (при необходимости округлите до сотых).`,
        answer: fmtNum(ans),
        accept: makeAccept(ans),
        numericAnswer: ans,
        tolerance: 0.02,
        answerDisplay: fmtNum(ans),
        solSteps: [
          String.raw`Масса соли: $${fmtNum((m1 * p1) / 100)} + ${fmtNum((m2 * p2) / 100)} = ${fmtNum((m1 * p1 + m2 * p2) / 100)}\text{ кг}$.`,
          String.raw`Делим на $${m1 + m2}\text{ кг}$ и умножаем на $100\%$: $${fmtNum(ans)}\%$.`,
        ],
      };
    },
  },
  {
    id: 'm-econ-diff',
    label: 'Экономика: дифф. платёж',
    topicId: 'p2hard',
    generate(rng = Math.random) {
      const step = randInt(5, 15, rng) * 10;
      const n = randInt(4, 6, rng);
      const r = randInt(1, 4, rng);
      const S = step * n;
      const sumDebt = (S + step) * n / 2;
      const overpay = (r / 100) * sumDebt;
      return {
        id: uid('gen-mecon', rng),
        num: 0,
        subject: 'math',
        topicId: 'p2hard',
        diff: 'hard',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Взят кредит $${S}\text{ тыс. руб.}$ на $${n}$ мес. под $${r}\%$ в месяц (дифференцированная схема: долг убывает равномерно). Найдите **переплату** (в тыс. руб.).`,
        answer: fmtNum(overpay),
        accept: makeAccept(overpay),
        numericAnswer: overpay,
        tolerance: 0.05,
        answerDisplay: fmtNum(overpay),
        solSteps: [
          String.raw`Ежемесячное уменьшение долга: $${step}\text{ тыс. руб.}$`,
          String.raw`Сумма остатков: $\dfrac{${S} + ${step}}{2} \cdot ${n} = ${sumDebt}$.`,
          String.raw`Переплата: $${r}\% \cdot ${sumDebt} = ${fmtNum(overpay)}\text{ тыс. руб.}$`,
        ],
      };
    },
  },
];
