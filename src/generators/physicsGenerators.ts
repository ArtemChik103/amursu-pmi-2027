import type { GeneratorSpec } from './mathGenerators';
import type { TaskItem } from '../types';

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function fmt(n: number): string {
  const r = Math.round(n * 100) / 100;
  return String(r).replace('.', ',');
}

function acceptOf(n: number): string[] {
  const r = Math.round(n * 100) / 100;
  const s = String(r);
  return Array.from(new Set([s, s.replace('.', ','), s.replace(',', '.')]));
}

function uid(prefix: string, rng: () => number): string {
  return `${prefix}-${Math.floor(rng() * 1_000_000_000).toString(36)}`;
}

export const PHYSICS_GENERATORS: GeneratorSpec[] = [
  {
    id: 'p-vt-graph',
    label: 'График v(t): путь и ср. скорость (SVG)',
    topicId: 'kin',
    generate(rng = Math.random): TaskItem {
      const t1 = randInt(2, 4, rng);
      const t2 = t1 + randInt(2, 6, rng);
      const v1 = randInt(1, 3, rng) * 10;
      const v2 = v1 + randInt(1, 2, rng) * 10;
      const s1 = 0.5 * t1 * v1;
      const s2 = 0.5 * (v1 + v2) * (t2 - t1);
      const sTot = s1 + s2;
      const vAvg = Math.round((sTot / t2) * 100) / 100;
      const sx = (t: number) => 40 + (t / t2) * 200;
      const sy = (v: number) => 136 - (v / (v2 + 5)) * 112;
      const svg = `<svg viewBox="0 0 275 162" width="275" height="162" xmlns="http://www.w3.org/2000/svg">
        <rect width="275" height="162" fill="#ffffff"/>
        <polygon points="40,136 ${sx(t1).toFixed(1)},${sy(v1).toFixed(1)} ${sx(t2).toFixed(1)},${sy(v2).toFixed(1)} ${sx(t2).toFixed(1)},136" fill="#ccfbf1" opacity="0.6"/>
        <line x1="36" y1="136" x2="255" y2="136" stroke="#334155" stroke-width="1.5"/>
        <polygon points="255,136 248,132 248,140" fill="#334155"/>
        <line x1="40" y1="140" x2="40" y2="12" stroke="#334155" stroke-width="1.5"/>
        <polygon points="40,12 36,19 44,19" fill="#334155"/>
        <polyline points="40,136 ${sx(t1).toFixed(1)},${sy(v1).toFixed(1)} ${sx(t2).toFixed(1)},${sy(v2).toFixed(1)}" fill="none" stroke="#0f766e" stroke-width="2.5"/>
        <line x1="${sx(t1).toFixed(1)}" y1="${sy(v1).toFixed(1)}" x2="${sx(t1).toFixed(1)}" y2="136" stroke="#64748b" stroke-dasharray="3,3"/>
        <line x1="40" y1="${sy(v1).toFixed(1)}" x2="${sx(t1).toFixed(1)}" y2="${sy(v1).toFixed(1)}" stroke="#64748b" stroke-dasharray="3,3"/>
        <line x1="${sx(t2).toFixed(1)}" y1="${sy(v2).toFixed(1)}" x2="${sx(t2).toFixed(1)}" y2="136" stroke="#64748b" stroke-dasharray="3,3"/>
        <line x1="40" y1="${sy(v2).toFixed(1)}" x2="${sx(t2).toFixed(1)}" y2="${sy(v2).toFixed(1)}" stroke="#64748b" stroke-dasharray="3,3"/>
        <circle cx="${sx(t1).toFixed(1)}" cy="${sy(v1).toFixed(1)}" r="3.4" fill="#dc2626"/>
        <circle cx="${sx(t2).toFixed(1)}" cy="${sy(v2).toFixed(1)}" r="3.4" fill="#dc2626"/>
        <text x="34" y="13" font-size="9" text-anchor="end" font-weight="bold" fill="#0f172a">v, м/с</text>
        <text x="252" y="152" font-size="9" font-weight="bold" fill="#0f172a">t, с</text>
        <text x="${sx(t1).toFixed(1)}" y="150" font-size="8.5" text-anchor="middle" fill="#475569">${t1}</text>
        <text x="${sx(t2).toFixed(1)}" y="150" font-size="8.5" text-anchor="middle" fill="#475569">${t2}</text>
        <text x="33" y="${(sy(v1)+3).toFixed(1)}" font-size="8.5" text-anchor="end" fill="#475569">${v1}</text>
        <text x="33" y="${(sy(v2)+3).toFixed(1)}" font-size="8.5" text-anchor="end" fill="#475569">${v2}</text>
      </svg>`;
      return {
        id: uid('gen-pvt', rng),
        num: 0,
        subject: 'physics',
        topicId: 'kin',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: 'м/с',
        source: 'generated',
        text: String.raw`По графику $v(t)$ найдите среднюю скорость движения за $0$–$${t2}\text{ с}$ (в м/с; при необходимости округлите до сотых).`,
        svgCond: svg,
        svgCondCap: 'Сгенерированный график зависимости v(t)',
        answer: fmt(vAvg),
        accept: acceptOf(vAvg),
        numericAnswer: vAvg,
        tolerance: 0.05,
        answerDisplay: fmt(vAvg),
        solSteps: [
          String.raw`Треугольник: $S_1 = \frac{1}{2}\cdot ${t1}\cdot ${v1} = ${s1}\text{ м}$.`,
          String.raw`Трапеция: $S_2 = \frac{${v1}+${v2}}{2}\cdot ${t2 - t1} = ${s2}\text{ м}$.`,
          String.raw`$v_{\text{ср}} = \dfrac{${sTot}}{${t2}} \approx ${fmt(vAvg)}\text{ м/с}$.`,
        ],
      };
    },
  },
  {
    id: 'p-non-si-speed',
    label: 'Перевод не-СИ (км/ч ↔ м/с)',
    topicId: 'kin',
    generate(rng = Math.random) {
      const mps = randInt(3, 30, rng);
      const kmh = Math.round(mps * 3.6 * 10) / 10;
      const toMps = rng() < 0.5;
      return toMps
        ? {
            id: uid('gen-pkm', rng),
            num: 0,
            subject: 'physics',
            topicId: 'kin',
            diff: 'base',
            diffLabel: 'Генератор',
            kind: 'input',
            unitHint: 'м/с',
            source: 'generated',
            text: String.raw`Скорость автомобиля равна $${fmt(kmh)}\text{ км/ч}$. Выразите её в **м/с**.`,
            answer: String(mps),
            accept: [String(mps)],
            numericAnswer: mps,
            answerDisplay: String(mps),
            solSteps: [String.raw`$${fmt(kmh)} / 3{,}6 = ${mps}\text{ м/с}$.`],
          }
        : {
            id: uid('gen-pms', rng),
            num: 0,
            subject: 'physics',
            topicId: 'kin',
            diff: 'base',
            diffLabel: 'Генератор',
            kind: 'input',
            unitHint: 'км/ч',
            source: 'generated',
            text: String.raw`Скорость велосипедиста равна $${mps}\text{ м/с}$. Выразите её в **км/ч**.`,
            answer: fmt(kmh),
            accept: acceptOf(kmh),
            numericAnswer: kmh,
            answerDisplay: fmt(kmh),
            solSteps: [String.raw`$${mps} \cdot 3{,}6 = ${fmt(kmh)}\text{ км/ч}$.`],
          };
    },
  },
  {
    id: 'p-mix-water',
    label: 'Тепловой баланс (смешивание воды)',
    topicId: 'mkt',
    generate(rng = Math.random) {
      const m1 = randInt(1, 5, rng);
      const m2 = randInt(1, 5, rng);
      const t1 = randInt(10, 30, rng);
      const t2 = randInt(50, 90, rng);
      const ans = Math.round(((m1 * t1 + m2 * t2) / (m1 + m2)) * 100) / 100;
      return {
        id: uid('gen-pmix', rng),
        num: 0,
        subject: 'physics',
        topicId: 'mkt',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: '°C',
        source: 'generated',
        text: String.raw`Смешали $${m1}\text{ кг}$ воды при $${t1}^\circ\text{C}$ и $${m2}\text{ кг}$ воды при $${t2}^\circ\text{C}$. Найдите установившуюся температуру (в $^\circ\text{C}$, до сотых).`,
        answer: fmt(ans),
        accept: acceptOf(ans),
        numericAnswer: ans,
        tolerance: 0.05,
        answerDisplay: fmt(ans),
        solSteps: [String.raw`$t = \dfrac{${m1}\cdot${t1} + ${m2}\cdot${t2}}{${m1}+${m2}} = ${fmt(ans)}^\circ\text{C}$.`],
      };
    },
  },
  {
    id: 'p-carnot',
    label: 'КПД цикла Карно',
    topicId: 'mkt',
    generate(rng = Math.random) {
      const t2 = randInt(2, 4, rng) * 100;
      const t1 = t2 + randInt(1, 4, rng) * 100;
      const eta = Math.round(((t1 - t2) / t1) * 10000) / 100;
      return {
        id: uid('gen-pcar', rng),
        num: 0,
        subject: 'physics',
        topicId: 'mkt',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: '%',
        source: 'generated',
        text: String.raw`Температура нагревателя идеальной тепловой машины $${t1}\text{ K}$, холодильника — $${t2}\text{ K}$. Найдите максимальный КПД (в процентах, до сотых).`,
        answer: fmt(eta),
        accept: acceptOf(eta),
        numericAnswer: eta,
        tolerance: 0.05,
        answerDisplay: fmt(eta),
        solSteps: [String.raw`$\eta = \dfrac{${t1} - ${t2}}{${t1}}\cdot 100\% = ${fmt(eta)}\%$.`],
      };
    },
  },
  {
    id: 'p-circuit',
    label: 'Смешанная цепь: закон Ома (SVG)',
    topicId: 'el',
    generate(rng = Math.random) {
      const pairs: [number, number, number][] = [
        [6, 3, 2],
        [12, 4, 3],
        [10, 10, 5],
        [6, 6, 3],
        [12, 6, 4],
      ];
      const [r1, r2, rpar] = pairs[randInt(0, pairs.length - 1, rng)];
      const r3 = randInt(2, 8, rng);
      const rTot = rpar + r3;
      const I = randInt(1, 5, rng);
      const U = I * rTot;
      const svg = `<svg viewBox="0 0 280 116" width="280" height="116" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="116" fill="#ffffff"/>
        <line x1="28" y1="92" x2="252" y2="92" stroke="#0f172a" stroke-width="2"/>
        <line x1="28" y1="44" x2="28" y2="92" stroke="#0f172a" stroke-width="2"/>
        <line x1="252" y1="44" x2="252" y2="92" stroke="#0f172a" stroke-width="2"/>
        <line x1="28" y1="44" x2="64" y2="44" stroke="#0f172a" stroke-width="2"/>
        <line x1="64" y1="20" x2="64" y2="68" stroke="#0f172a" stroke-width="2"/>
        <line x1="152" y1="20" x2="152" y2="68" stroke="#0f172a" stroke-width="2"/>
        <line x1="64" y1="20" x2="86" y2="20" stroke="#0f172a" stroke-width="2"/>
        <line x1="130" y1="20" x2="152" y2="20" stroke="#0f172a" stroke-width="2"/>
        <rect x="86" y="11" width="44" height="18" fill="#f0fdfa" stroke="#0f766e" stroke-width="2"/>
        <text x="108" y="23" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#0f172a">R1=${r1}</text>
        <line x1="64" y1="68" x2="86" y2="68" stroke="#0f172a" stroke-width="2"/>
        <line x1="130" y1="68" x2="152" y2="68" stroke="#0f172a" stroke-width="2"/>
        <rect x="86" y="59" width="44" height="18" fill="#f0fdfa" stroke="#0f766e" stroke-width="2"/>
        <text x="108" y="71" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#0f172a">R2=${r2}</text>
        <line x1="152" y1="44" x2="178" y2="44" stroke="#0f172a" stroke-width="2"/>
        <rect x="178" y="35" width="44" height="18" fill="#f0fdfa" stroke="#0f766e" stroke-width="2"/>
        <text x="200" y="47" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#0f172a">R3=${r3}</text>
        <line x1="222" y1="44" x2="252" y2="44" stroke="#0f172a" stroke-width="2"/>
        <rect x="110" y="84" width="60" height="16" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="140" y="95" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#b91c1c">U = ${U} В</text>
      </svg>`;
      return {
        id: uid('gen-pcirc', rng),
        num: 0,
        subject: 'physics',
        topicId: 'el',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: 'А',
        source: 'generated',
        text: String.raw`На схеме $R_1 = ${r1}\text{ Ом}$, $R_2 = ${r2}\text{ Ом}$, $R_3 = ${r3}\text{ Ом}$, $U = ${U}\text{ В}$. Найдите общий ток в цепи (в А).`,
        svgCond: svg,
        svgCondCap: 'Сгенерированная электрическая цепь',
        answer: String(I),
        accept: [String(I)],
        numericAnswer: I,
        answerDisplay: String(I),
        solSteps: [
          String.raw`Параллельный участок: $R_{12} = \dfrac{${r1}\cdot ${r2}}{${r1}+${r2}} = ${rpar}\text{ Ом}$.`,
          String.raw`Полное сопротивление: $R = ${rpar} + ${r3} = ${rTot}\text{ Ом}$.`,
          String.raw`Ток: $I = \dfrac{${U}}{${rTot}} = ${I}\text{ А}$.`,
        ],
      };
    },
  },
  {
    id: 'p-lorentz-hand',
    label: 'Правило левой руки (+ и − заряд, SVG)',
    topicId: 'mag',
    generate(rng = Math.random): TaskItem {
      // Coordinate system: +x right, +y up, +z out of page (dot)
      // F = sign(q) * (v x B)
      const bInto = rng() < 0.5; // true -> B = (0,0,-1) [x]; false -> B = (0,0,+1) [dot]
      const vDirs = [
        { name: 'вправо', dx: 1, dy: 0 },
        { name: 'влево', dx: -1, dy: 0 },
        { name: 'вверх', dx: 0, dy: 1 },
        { name: 'вниз', dx: 0, dy: -1 },
      ];
      const vd = vDirs[randInt(0, 3, rng)];
      const positive = rng() < 0.5;
      const bz = bInto ? -1 : 1;
      const sgn = positive ? 1 : -1;
      // v x B = (dy*bz - 0, 0 - dx*bz, 0) = (dy*bz, -dx*bz)
      const fx = sgn * vd.dy * bz;
      const fy = sgn * -vd.dx * bz;
      const ansDir = fx === 1 ? 'Вправо' : fx === -1 ? 'Влево' : fy === 1 ? 'Вверх' : 'Вниз';
      const opts = ['Вверх', 'Вниз', 'Влево', 'Вправо'];
      const ansIdx = String(opts.indexOf(ansDir) + 1);

      const cx = 110;
      const cy = 65;
      const ex = cx + vd.dx * 46;
      const ey = cy - vd.dy * 46;
      const sym = bInto
        ? `<line x1="-5" y1="-5" x2="5" y2="5"/><line x1="5" y1="-5" x2="-5" y2="5"/>`
        : `<circle cx="0" cy="0" r="2.6" fill="#475569"/>`;
      const fieldPts = [
        [30, 24], [85, 24], [140, 24], [30, 106], [85, 106], [140, 106],
      ]
        .map(([px, py]) => `<g transform="translate(${px},${py})" stroke="#64748b" stroke-width="1.3">${sym}</g>`)
        .join('');

      const svg = `<svg viewBox="0 0 220 130" width="220" height="130" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="130" fill="#ffffff"/>
        ${fieldPts}
        <rect x="166" y="10" width="46" height="18" rx="3" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="189" y="22" font-size="8.5" font-weight="bold" text-anchor="middle" fill="#334155">B (${bInto ? '×' : '⊙'})</text>
        <defs><marker id="arrV" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto"><polygon points="0 0, 8 3.5, 0 7" fill="#0f766e"/></marker></defs>
        <line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="#0f766e" stroke-width="2.5" marker-end="url(#arrV)"/>
        <circle cx="${cx}" cy="${cy}" r="11" fill="${positive ? '#fee2e2' : '#dbeafe'}" stroke="${positive ? '#b91c1c' : '#1d4ed8'}" stroke-width="2"/>
        <text x="${cx}" y="${cy + 4.5}" font-size="13" font-weight="bold" text-anchor="middle" fill="${positive ? '#991b1b' : '#1e3a8a'}">${positive ? '+' : '−'}</text>
      </svg>`;

      return {
        id: uid('gen-plor', rng),
        num: 0,
        subject: 'physics',
        topicId: 'mag',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'mcq',
        source: 'generated',
        text: String.raw`**${positive ? 'Положительный' : 'Отрицательный'}** заряд влетает **${vd.name}** в однородное магнитное поле, направленное **${bInto ? 'от наблюдателя (×)' : 'на наблюдателя (⊙)'}**. Куда направлена сила Лоренца?`,
        svgCond: svg,
        svgCondCap: 'Тренировка правила левой руки',
        options: opts,
        answer: ansIdx,
        answerDisplay: `${ansIdx} (${ansDir.toLowerCase()})`,
        hint: String.raw`Линии $\vec{B}$ входят в ладонь, 4 пальца по $\vec{v}$; ${positive ? 'для (+) заряда ответ показывает большой палец' : 'для (−) заряда направление разворачивается на противоположное!'}.`,
        solSteps: [
          String.raw`Поле направлено ${bInto ? 'от нас (×) — ладонь к себе' : 'на нас (⊙) — ладонь от себя'}.`,
          String.raw`Четыре пальца — ${vd.name}. ${positive ? 'Заряд положительный: оставляем направление большого пальца.' : 'Заряд отрицательный: разворачиваем направление на 180°.'}`,
          String.raw`Итог: сила Лоренца направлена **${ansDir.toLowerCase()}**.`,
        ],
      };
    },
  },
  {
    id: 'p-lens',
    label: 'Тонкая линза (расчёт f)',
    topicId: 'opt',
    generate(rng = Math.random) {
      // Choose clean pairs (F, d) -> f = Fd / (d - F) integer
      const triples: [number, number, number][] = [
        [10, 20, 20],
        [12, 20, 30],
        [15, 20, 60],
        [20, 30, 60],
        [10, 15, 30],
        [20, 60, 30],
        [15, 30, 30],
        [12, 36, 18],
      ];
      const [F, d, f] = triples[randInt(0, triples.length - 1, rng)];
      return {
        id: uid('gen-plens', rng),
        num: 0,
        subject: 'physics',
        topicId: 'opt',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: 'см',
        source: 'generated',
        text: String.raw`Предмет расположен на расстоянии $${d}\text{ см}$ от собирающей линзы с фокусным расстоянием $${F}\text{ см}$. Найдите расстояние от линзы до действительного изображения (в см).`,
        answer: String(f),
        accept: [String(f)],
        numericAnswer: f,
        answerDisplay: String(f),
        solSteps: [
          String.raw`$\dfrac{1}{f} = \dfrac{1}{${F}} - \dfrac{1}{${d}} = \dfrac{1}{${f}} \Rightarrow f = ${f}\text{ см}$.`,
        ],
      };
    },
  },
  {
    id: 'p-nuclear',
    label: 'Ядерные распады (α / β⁻)',
    topicId: 'qnt',
    generate(rng = Math.random) {
      const isAlpha = rng() < 0.5;
      const A = isAlpha ? randInt(200, 240, rng) : randInt(14, 90, rng);
      const Z = isAlpha ? randInt(82, 95, rng) : randInt(6, 40, rng);
      const ansA = isAlpha ? A - 4 : A;
      const ansZ = isAlpha ? Z - 2 : Z + 1;
      return {
        id: uid('gen-pnuc', rng),
        num: 0,
        subject: 'physics',
        topicId: 'qnt',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: 'Z',
        source: 'generated',
        text: String.raw`Ядро $^{${A}}_{${Z}}X$ испытывает **${isAlpha ? '$\\alpha$-распад' : '$\\beta^-$-распад'}**. Каким станет **зарядовое число** $Z$ дочернего ядра?`,
        answer: String(ansZ),
        accept: [String(ansZ)],
        numericAnswer: ansZ,
        answerDisplay: String(ansZ),
        solSteps: [
          isAlpha
            ? String.raw`При $\alpha$-распаде вылетает $^4_2\text{He}$: $A' = ${A} - 4 = ${ansA}$, $Z' = ${Z} - 2 = ${ansZ}$.`
            : String.raw`При $\beta^-$-распаде вылетает $^0_{-1}e$: $A' = ${A}$, $Z' = ${Z} - (-1) = ${ansZ}$.`,
        ],
      };
    },
  },
  {
    id: 'p-pv-graph',
    label: 'График p(V): работа газа (SVG)',
    topicId: 'mkt',
    generate(rng = Math.random) {
      // Trapezoid or rectangle on p(V) diagram: V in m^3 (0.01..0.06), p in kPa (100..400)
      const isTrap = rng() < 0.6;
      const v1 = randInt(1, 3, rng); // * 0.01 m^3
      const v2 = v1 + randInt(2, 4, rng); // * 0.01 m^3
      const p1 = randInt(1, 3, rng) * 100; // kPa
      const p2 = isTrap ? p1 + randInt(1, 2, rng) * 100 : p1;
      const dv = (v2 - v1) * 0.01;
      const workKJ = Math.round(((p1 + p2) / 2) * dv * 100) / 100;

      const x1 = 56 + (v1 / 8) * 190;
      const x2 = 56 + (v2 / 8) * 190;
      const y1 = 136 - (p1 / 520) * 112;
      const y2 = 136 - (p2 / 520) * 112;

      const svg = `<svg viewBox="0 0 280 166" width="280" height="166" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="166" fill="#ffffff"/>
        <polygon points="${x1.toFixed(1)},136 ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},136" fill="#ccfbf1" opacity="0.7"/>
        <line x1="48" y1="136" x2="262" y2="136" stroke="#334155" stroke-width="1.5"/>
        <polygon points="262,136 255,132 255,140" fill="#334155"/>
        <line x1="56" y1="142" x2="56" y2="12" stroke="#334155" stroke-width="1.5"/>
        <polygon points="56,12 52,19 60,19" fill="#334155"/>
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0f766e" stroke-width="2.6"/>
        <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x1.toFixed(1)}" y2="136" stroke="#64748b" stroke-dasharray="3,3"/>
        <line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${x2.toFixed(1)}" y2="136" stroke="#64748b" stroke-dasharray="3,3"/>
        <line x1="56" y1="${y1.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#64748b" stroke-dasharray="3,3"/>
        ${isTrap ? `<line x1="56" y1="${y2.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#64748b" stroke-dasharray="3,3"/>` : ''}
        <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3.4" fill="#dc2626"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.4" fill="#dc2626"/>
        <text x="50" y="14" font-size="8.5" text-anchor="end" font-weight="bold" fill="#0f172a">p, кПа</text>
        <text x="260" y="152" font-size="8.5" text-anchor="end" font-weight="bold" fill="#0f172a">V, 10⁻² м³</text>
        <text x="${x1.toFixed(1)}" y="150" font-size="8.5" text-anchor="middle" fill="#475569">${v1}</text>
        <text x="${x2.toFixed(1)}" y="150" font-size="8.5" text-anchor="middle" fill="#475569">${v2}</text>
        <text x="50" y="${(y1 + 3).toFixed(1)}" font-size="8.5" text-anchor="end" fill="#475569">${p1}</text>
        ${isTrap ? `<text x="50" y="${(y2 + 3).toFixed(1)}" font-size="8.5" text-anchor="end" fill="#475569">${p2}</text>` : ''}
      </svg>`;

      return {
        id: uid('gen-ppv', rng),
        num: 0,
        subject: 'physics',
        topicId: 'mkt',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: 'кДж',
        source: 'generated',
        text: String.raw`По графику $p(V)$ найдите работу, совершённую газом при расширении от $V_1 = ${fmt(v1 * 0.01)}\text{ м}^3$ до $V_2 = ${fmt(v2 * 0.01)}\text{ м}^3$ (ответ в **кДж**).`,
        svgCond: svg,
        svgCondCap: 'Диаграмма p(V) — площадь под графиком равна работе',
        answer: fmt(workKJ),
        accept: acceptOf(workKJ),
        numericAnswer: workKJ,
        tolerance: 0.05,
        answerDisplay: fmt(workKJ),
        hint: String.raw`Работа газа численно равна площади фигуры под графиком $p(V)$. Учти приставку кПа ($\cdot 10^3$ Па) — сразу получаются кДж!`,
        solSteps: [
          isTrap
            ? String.raw`Площадь трапеции: $A = \dfrac{${p1} + ${p2}}{2} \cdot (${fmt(v2 * 0.01)} - ${fmt(v1 * 0.01)}) = ${fmt(workKJ)}\text{ кДж}$.`
            : String.raw`Изобарное расширение (прямоугольник): $A = ${p1} \cdot (${fmt(v2 * 0.01)} - ${fmt(v1 * 0.01)}) = ${fmt(workKJ)}\text{ кДж}$.`,
        ],
      };
    },
  },
  {
    id: 'p-match-gen',
    label: 'Соответствие (3 цифры)',
    topicId: 'qnt',
    generate(rng = Math.random) {
      const pools: { title: string; pairs: [string, string][]; extra: string }[] = [
        {
          title: 'величиной и её единицей СИ',
          pairs: [
            ['Индукция магнитного поля', 'Тесла (Тл)'],
            ['Электроёмкость', 'Фарад (Ф)'],
            ['Индуктивность', 'Генри (Гн)'],
            ['Магнитный поток', 'Вебер (Вб)'],
            ['Напряжённость поля', 'В/м'],
            ['Оптическая сила', 'диоптрия (дптр)'],
          ],
          extra: 'Ватт (Вт)',
        },
        {
          title: 'величиной и её формулой',
          pairs: [
            ['Кинетическая энергия', '$mv^2/2$'],
            ['Импульс тела', '$mv$'],
            ['Импульс силы', '$Ft$'],
            ['Мощность тока', '$UI$'],
            ['Давление жидкости', '$\\rho g h$'],
            ['Энергия фотона', '$h\\nu$'],
          ],
          extra: '$qU$',
        },
        {
          title: 'физической величиной и прибором',
          pairs: [
            ['Атмосферное давление', 'Барометр'],
            ['Сила тока', 'Амперметр'],
            ['Напряжение', 'Вольтметр'],
            ['Объём жидкости', 'Мензурка'],
            ['Сила (тяжести/упругости)', 'Динамометр'],
            ['Влажность воздуха', 'Гигрометр'],
          ],
          extra: 'Спидометр',
        },
      ];
      const pool = pools[randInt(0, pools.length - 1, rng)];
      const shuffled = [...pool.pairs];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const chosen = shuffled.slice(0, 3);
      const choices = [...chosen.map((p) => p[1]), pool.extra];
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      const code = chosen.map((p) => String(choices.indexOf(p[1]) + 1)).join('');
      return {
        id: uid('gen-pmatch', rng),
        num: 0,
        subject: 'physics',
        topicId: 'qnt',
        diff: 'mid',
        diffLabel: 'Генератор',
        kind: 'match',
        source: 'generated',
        text: String.raw`Установите соответствие между ${pool.title} (введите 3 цифры без пробелов для А, Б, В):
**А)** ${chosen[0][0]}  **Б)** ${chosen[1][0]}  **В)** ${chosen[2][0]}
*Варианты:* 1) ${choices[0]}  2) ${choices[1]}  3) ${choices[2]}  4) ${choices[3]}`,
        answer: code,
        accept: [code],
        answerDisplay: code,
        solSteps: [
          String.raw`А) ${chosen[0][0]} → ${choices.indexOf(chosen[0][1]) + 1} (${chosen[0][1]}).`,
          String.raw`Б) ${chosen[1][0]} → ${choices.indexOf(chosen[1][1]) + 1} (${chosen[1][1]}).`,
          String.raw`В) ${chosen[2][0]} → ${choices.indexOf(chosen[2][1]) + 1} (${chosen[2][1]}).`,
        ],
      };
    },
  },
  {
    id: 'p-si-prefixes',
    label: 'Приставки СИ и см² / см³',
    topicId: 'kin',
    generate(rng = Math.random) {
      const cases = [
        () => {
          const val = randInt(2, 9, rng) * 100;
          const ans = val / 1e6;
          return {
            text: String.raw`Переведите $${val}\text{ см}^3$ в **м³**. (Введите число, например \`0,0005\`, или в степени — \`5e-4\`).`,
            ans,
            hint: String.raw`$1\text{ см} = 10^{-2}\text{ м} \Rightarrow 1\text{ см}^3 = 10^{-6}\text{ м}^3$.`,
            sol: String.raw`$${val} \cdot 10^{-6} = ${ans.toExponential(1).replace('.', ',')}\text{ м}^3$.`,
            disp: String(ans).replace('.', ','),
            unit: 'м³',
          };
        },
        () => {
          const val = randInt(2, 9, rng) * 10;
          const ans = val / 10000;
          return {
            text: String.raw`Переведите площадь $${val}\text{ см}^2$ в **м²**.`,
            ans,
            hint: String.raw`$1\text{ см}^2 = (10^{-2}\text{ м})^2 = 10^{-4}\text{ м}^2$.`,
            sol: String.raw`$${val} \cdot 10^{-4} = ${String(ans).replace('.', ',')}\text{ м}^2$.`,
            disp: String(ans).replace('.', ','),
            unit: 'м²',
          };
        },
        () => {
          const val = randInt(2, 9, rng) * 100;
          const ans = val / 1000;
          return {
            text: String.raw`Выразите заряд $${val}\text{ мкКл}$ в **мКл**.`,
            ans,
            hint: String.raw`мк ($10^{-6}$) меньше м ($10^{-3}$) в $1000$ раз.`,
            sol: String.raw`$${val}\text{ мкКл} = ${val}/1000 = ${fmt(ans)}\text{ мКл}$.`,
            disp: fmt(ans),
            unit: 'мКл',
          };
        },
        () => {
          const val = randInt(2, 15, rng) * 10;
          const ans = val / 1000;
          return {
            text: String.raw`Выразите объём $${val}\text{ л}$ в **м³**.`,
            ans,
            hint: String.raw`$1\text{ л} = 1\text{ дм}^3 = 10^{-3}\text{ м}^3$.`,
            sol: String.raw`$${val} / 1000 = ${fmt(ans)}\text{ м}^3$.`,
            disp: fmt(ans),
            unit: 'м³',
          };
        },
        () => {
          const val = randInt(2, 8, rng);
          const ans = val * 1000;
          return {
            text: String.raw`Выразите частоту $${val}\text{ МГц}$ в **кГц**.`,
            ans,
            hint: String.raw`М ($10^6$) больше к ($10^3$) в $1000$ раз.`,
            sol: String.raw`$${val}\text{ МГц} = ${val}\cdot 1000 = ${ans}\text{ кГц}$.`,
            disp: String(ans),
            unit: 'кГц',
          };
        },
      ];
      const item = cases[randInt(0, cases.length - 1, rng)]();
      const s = String(item.ans);
      return {
        id: uid('gen-psi', rng),
        num: 0,
        subject: 'physics',
        topicId: 'kin',
        diff: 'base',
        diffLabel: 'Генератор',
        kind: 'input',
        unitHint: item.unit,
        source: 'generated',
        text: item.text,
        answer: s.replace('.', ','),
        accept: Array.from(new Set([s, s.replace('.', ','), item.ans.toExponential(), item.ans.toExponential(1)])),
        numericAnswer: item.ans,
        tolerance: Math.max(1e-7, Math.abs(item.ans) * 0.01),
        answerDisplay: item.disp,
        hint: item.hint,
        solSteps: [item.sol],
      };
    },
  },
];
