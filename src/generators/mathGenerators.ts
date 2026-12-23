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
  {
    id: 'm-deriv-graph',
    label: "График f'(x) vs f(x) (SVG)",
    topicId: 'deriv',
    generate(rng = Math.random) {
      // Build a clean piecewise-linear graph representing either f'(x) or f(x)
      // Mode 1: graph of f'(x) crossing Ox at distinct roots -> count local maxima/minima or increasing length
      // Mode 2: graph of f(x) -> count points where f'(x) = 0 (extrema)
      const askMax = rng() < 0.5;
      const isDerivGraph = rng() < 0.65;
      // Construct integer x from -3..5 with alternating signs
      const yVals = [
        rng() < 0.5 ? -2 : 2,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
      ];
      // Build 3 guaranteed distinct crossings or smooth peaks
      const roots = [randInt(-2, -1, rng), randInt(0, 1, rng), randInt(2, 4, rng)];
      const startSign = rng() < 0.5 ? 1 : -1;
      for (let i = 0; i <= 8; i++) {
        const x = -3 + i;
        let s = startSign;
        for (const r of roots) {
          if (x > r) s *= -1;
        }
        // exact 0 at roots
        if (roots.includes(x)) yVals[i] = 0;
        else yVals[i] = s * (1 + (i % 2));
      }

      // Compute exact answer from polyline points (-3..5)
      const pts: [number, number][] = [];
      for (let i = 0; i < 9; i++) pts.push([-3 + i, yVals[i]]);

      const ox = 110;
      const oy = 96;
      const sx = 24;
      const sy = 22;
      const svgPts = pts.map(([x, y]) => `${(ox + x * sx).toFixed(1)},${(oy - y * sy).toFixed(1)}`).join(' ');

      let answerNum = 0;
      let labelY = "y = f'(x)";
      let text = '';
      let hint = '';
      let sol: string[] = [];

      if (isDerivGraph) {
        labelY = "y = f'(x)";
        // Check sign change across each interior root
        const maxRoots: number[] = [];
        const minRoots: number[] = [];
        for (let i = 1; i < pts.length - 1; i++) {
          const [rx, ry] = pts[i];
          if (ry === 0) {
            const left = pts[i - 1][1];
            const right = pts[i + 1][1];
            if (left > 0 && right < 0) maxRoots.push(rx);
            if (left < 0 && right > 0) minRoots.push(rx);
          }
        }
        answerNum = askMax ? maxRoots.length : minRoots.length;
        text = askMax
          ? String.raw`На рисунке изображён график **производной** $y = f'(x)$ на отрезке $[-3;\, 5]$. Найдите число точек **максимума** функции $f(x)$ на интервале $(-3;\, 5)$.`
          : String.raw`На рисунке изображён график **производной** $y = f'(x)$ на отрезке $[-3;\, 5]$. Найдите число точек **минимума** функции $f(x)$ на интервале $(-3;\, 5)$.`;
        hint = askMax
          ? String.raw`Точка максимума функции — место, где **производная** меняет знак с **$+$** на **$-$**.`
          : String.raw`Точка минимума функции — место, где **производная** меняет знак с **$-$** на **$+$**.`;
        sol = [
          String.raw`Пересечения графика $f'(x)$ с осью $Ox$ (смена знака): точки $x \in \{${roots.join(', ')}\}$.`,
          askMax
            ? String.raw`Переход $+$ → $-$ (максимум): $\{${maxRoots.length ? maxRoots.join(', ') : '\\varnothing'}\}$ — всего **${answerNum}**.`
            : String.raw`Переход $-$ → $+$ (минимум): $\{${minRoots.length ? minRoots.join(', ') : '\\varnothing'}\}$ — всего **${answerNum}**.`,
        ];
      } else {
        labelY = 'y = f(x)';
        // Generate explicit zigzag curve with known strict local extrema
        const eCount = randInt(2, 4, rng);
        const fPts: [number, number][] = [];
        let dir = rng() < 0.5 ? 1 : -1;
        fPts.push([-3, -dir]);
        for (let k = 0; k < eCount; k++) {
          const px = -2 + Math.round((k * 6) / eCount);
          const py = dir * 2;
          fPts.push([px, py]);
          dir *= -1;
        }
        fPts.push([5, -dir]);
        // ensure strictly increasing x
        const uniquePts: [number, number][] = [];
        for (const p of fPts) {
          if (uniquePts.length === 0 || p[0] > uniquePts[uniquePts.length - 1][0]) uniquePts.push(p);
        }
        // recalculate extrema from uniquePts
        const extXs: number[] = [];
        for (let i = 1; i < uniquePts.length - 1; i++) {
          const prevY = uniquePts[i - 1][1];
          const curY = uniquePts[i][1];
          const nextY = uniquePts[i + 1][1];
          if ((curY > prevY && curY > nextY) || (curY < prevY && curY < nextY)) extXs.push(uniquePts[i][0]);
        }
        answerNum = extXs.length;
        const customSvgPts = uniquePts.map(([x, y]) => `${(ox + x * sx).toFixed(1)},${(oy - y * sy).toFixed(1)}`).join(' ');
        const svg2 = `<svg viewBox="0 0 264 190" width="264" height="190" xmlns="http://www.w3.org/2000/svg">
          <rect width="264" height="190" fill="#ffffff"/>
          <g stroke="#e2e8f0" stroke-width="1">
            ${[-3,-2,-1,0,1,2,3,4,5].map((i) => `<line x1="${ox+i*sx}" y1="16" x2="${ox+i*sx}" y2="174"/>`).join('')}
            ${[-3,-2,-1,0,1,2,3].map((j) => `<line x1="20" y1="${oy-j*sy}" x2="246" y2="${oy-j*sy}"/>`).join('')}
          </g>
          <line x1="18" y1="${oy}" x2="250" y2="${oy}" stroke="#334155" stroke-width="1.5"/>
          <polygon points="250,${oy} 243,${oy-4} 243,${oy+4}" fill="#334155"/>
          <line x1="${ox}" y1="176" x2="${ox}" y2="12" stroke="#334155" stroke-width="1.5"/>
          <polygon points="${ox},12 ${ox-4},19 ${ox+4},19" fill="#334155"/>
          <polyline points="${customSvgPts}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-linejoin="round"/>
          ${uniquePts.map(([x, y]) => `<circle cx="${(ox+x*sx).toFixed(1)}" cy="${(oy-y*sy).toFixed(1)}" r="3.2" fill="#dc2626"/>`).join('')}
          <rect x="174" y="10" width="76" height="18" rx="3" fill="#eff6ff" stroke="#bfdbfe"/>
          <text x="212" y="22" font-size="9" font-weight="bold" text-anchor="middle" fill="#1d4ed8">${labelY}</text>
          <text x="246" y="${oy+13}" font-size="9" font-weight="bold" fill="#0f172a">x</text>
          <text x="${ox-10}" y="18" font-size="9" font-weight="bold" fill="#0f172a">y</text>
        </svg>`;
        return {
          id: uid('gen-mderf', rng),
          num: 0,
          subject: 'math',
          topicId: 'deriv',
          diff: 'mid',
          diffLabel: 'Генератор',
          kind: 'input',
          source: 'generated',
          text: String.raw`На рисунке изображён график **самой функции** $y = f(x)$ на отрезке $[-3;\, 5]$. Найдите количество **точек экстремума** (вершин и впадин) на интервале $(-3;\, 5)$.`,
          svgCond: svg2,
          svgCondCap: 'График функции y = f(x)',
          answer: String(answerNum),
          accept: [String(answerNum)],
          numericAnswer: answerNum,
          answerDisplay: String(answerNum),
          hint: String.raw`Это **не** производная, а сама функция $f(x)$ — считай локальные вершины и впадины (пики), где меняется возрастание и убывание.`,
          solSteps: [
            String.raw`Точки экстремума (смена монотонности): $x \in \{${extXs.join(', ')}\}$.`,
            String.raw`Всего точек: **${answerNum}**.`,
          ],
        };
      }

      const svg = `<svg viewBox="0 0 264 190" width="264" height="190" xmlns="http://www.w3.org/2000/svg">
        <rect width="264" height="190" fill="#ffffff"/>
        <g stroke="#e2e8f0" stroke-width="1">
          ${[-3,-2,-1,0,1,2,3,4,5].map((i) => `<line x1="${ox+i*sx}" y1="16" x2="${ox+i*sx}" y2="174"/>`).join('')}
          ${[-3,-2,-1,0,1,2,3].map((j) => `<line x1="20" y1="${oy-j*sy}" x2="246" y2="${oy-j*sy}"/>`).join('')}
        </g>
        <line x1="18" y1="${oy}" x2="250" y2="${oy}" stroke="#334155" stroke-width="1.5"/>
        <polygon points="250,${oy} 243,${oy-4} 243,${oy+4}" fill="#334155"/>
        <line x1="${ox}" y1="176" x2="${ox}" y2="12" stroke="#334155" stroke-width="1.5"/>
        <polygon points="${ox},12 ${ox-4},19 ${ox+4},19" fill="#334155"/>
        <polyline points="${svgPts}" fill="none" stroke="#be123c" stroke-width="2.4" stroke-linejoin="round"/>
        ${roots.map((r) => `<circle cx="${(ox+r*sx).toFixed(1)}" cy="${oy}" r="3.4" fill="#1d4ed8"/>`).join('')}
        <rect x="174" y="10" width="76" height="18" rx="3" fill="#fff1f2" stroke="#fecdd3"/>
        <text x="212" y="22" font-size="9" font-weight="bold" text-anchor="middle" fill="#be123c">${labelY}</text>
        <text x="246" y="${oy+13}" font-size="9" font-weight="bold" fill="#0f172a">x</text>
        <text x="${ox-10}" y="18" font-size="9" font-weight="bold" fill="#0f172a">y</text>
      </svg>`;

      return {
        id: uid('gen-mderg', rng),
        num: 0,
        subject: 'math',
        topicId: 'deriv',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text,
        svgCond: svg,
        svgCondCap: "График производной y = f'(x)",
        answer: String(answerNum),
        accept: [String(answerNum)],
        numericAnswer: answerNum,
        answerDisplay: String(answerNum),
        hint,
        solSteps: sol,
      };
    },
  },
  {
    id: 'm-space-geom',
    label: 'Координаты 3D: длина и сфера',
    topicId: 'geom1',
    generate(rng = Math.random) {
      const mode = rng() < 0.5 ? 'dist' : 'sphere';
      if (mode === 'dist') {
        const triples: [number, number, number, number][] = [
          [1, 2, 2, 3],
          [2, 3, 6, 7],
          [2, 1, 2, 3],
          [4, 4, 2, 6],
          [3, 4, 12, 13],
          [1, 4, 8, 9],
        ];
        const [dx, dy, dz, len] = triples[randInt(0, triples.length - 1, rng)];
        const ax = randInt(-3, 3, rng);
        const ay = randInt(-3, 3, rng);
        const az = randInt(-3, 3, rng);
        const sx = rng() < 0.5 ? 1 : -1;
        const sy = rng() < 0.5 ? 1 : -1;
        const sz = rng() < 0.5 ? 1 : -1;
        const bx = ax + sx * dx;
        const by = ay + sy * dy;
        const bz = az + sz * dz;
        return {
          id: uid('gen-m3d', rng),
          num: 0,
          subject: 'math',
          topicId: 'geom1',
          diff: 'base',
          diffLabel: 'Генератор',
          kind: 'input',
          source: 'generated',
          text: String.raw`Даны точки $A(${ax};\, ${ay};\, ${az})$ и $B(${bx};\, ${by};\, ${bz})$. Найдите длину вектора $\overrightarrow{AB}$.`,
          answer: String(len),
          accept: [String(len)],
          numericAnswer: len,
          answerDisplay: String(len),
          hint: String.raw`$|\overrightarrow{AB}| = \sqrt{(x_B-x_A)^2 + (y_B-y_A)^2 + (z_B-z_A)^2}$.`,
          solSteps: [
            String.raw`$\overrightarrow{AB} = \{${bx - ax};\, ${by - ay};\, ${bz - az}\}$.`,
            String.raw`$|\overrightarrow{AB}| = \sqrt{${dx * dx} + ${dy * dy} + ${dz * dz}} = \sqrt{${len * len}} = ${len}$.`,
          ],
        };
      }
      const x0 = randInt(-5, 5, rng);
      const y0 = randInt(-5, 5, rng);
      const z0 = randInt(-5, 5, rng);
      const r = randInt(2, 6, rng);
      const sum = x0 + y0 + z0;
      const fmtTerm = (v: string, c: number) => (c === 0 ? `${v}^2` : c > 0 ? `(${v} - ${c})^2` : `(${v} + ${Math.abs(c)})^2`);
      return {
        id: uid('gen-msph', rng),
        num: 0,
        subject: 'math',
        topicId: 'geom1',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        source: 'generated',
        text: String.raw`Сфера задана уравнением $${fmtTerm('x', x0)} + ${fmtTerm('y', y0)} + ${fmtTerm('z', z0)} = ${r * r}$. Найдите сумму координат её центра $x_0 + y_0 + z_0$.`,
        answer: String(sum),
        accept: [String(sum)],
        numericAnswer: sum,
        answerDisplay: String(sum),
        hint: String.raw`Уравнение сферы: $(x - x_0)^2 + (y - y_0)^2 + (z - z_0)^2 = R^2$ — бери числа с противоположными знаками.`,
        solSteps: [
          String.raw`Центр сферы: $(${x0};\, ${y0};\, ${z0})$, радиус $R = ${r}$.`,
          String.raw`Сумма координат: $${x0} + (${y0}) + (${z0}) = ${sum}$.`,
        ],
      };
    },
  },
];
