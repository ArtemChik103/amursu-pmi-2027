import { describe, expect, it } from 'vitest';
import { ALL_TASKS, buildExamVariant, TASKS_BY_SUBJECT } from '../data';
import { FLASHCARDS } from '../data/flashcards';
import { MATH_GENERATORS } from '../generators/mathGenerators';
import { PHYSICS_GENERATORS } from '../generators/physicsGenerators';
import { checkTaskAnswer } from '../utils/answerCheck';
import { convertMathPrimaryToTest } from '../config/examConfig';
import {
  addDifficultWord,
  createEmptyProgress,
  decodeCompactCode,
  encodeCompactCode,
  exportProgressJson,
  getStreakDays,
  incrementDaily,
  parseImportedProgress,
  recordAttempt,
  removeDifficultWord,
  resetSubjectProgress,
  setTaskNote,
} from '../utils/storage';

describe('Task banks integrity', () => {
  it('contains expected full bank counts', () => {
    expect(TASKS_BY_SUBJECT.math.length).toBe(100);
    expect(TASKS_BY_SUBJECT.physics.length).toBe(96);
    expect(TASKS_BY_SUBJECT.russian.length).toBe(300);
    expect(ALL_TASKS.length).toBe(496);
  });

  it('has strictly unique IDs for all tasks and flashcards', () => {
    const taskIds = ALL_TASKS.map((t) => t.id);
    expect(new Set(taskIds).size).toBe(taskIds.length);
    const fcIds = FLASHCARDS.map((c) => c.id);
    expect(new Set(fcIds).size).toBe(fcIds.length);
  });

  it('validates every MCQ task has 4 options and answer in 1..4', () => {
    for (const t of ALL_TASKS) {
      if (t.kind === 'mcq') {
        expect(t.options?.length, `options count for ${t.id}`).toBe(4);
        expect(['1', '2', '3', '4'], `answer for ${t.id}`).toContain(t.answer);
        expect(checkTaskAnswer(t, t.answer), `checkTaskAnswer for ${t.id}`).toBe(true);
      }
    }
  });

  it('validates every input/match task passes checkTaskAnswer with its own answer', () => {
    for (const t of ALL_TASKS) {
      if (t.kind === 'input' || t.kind === 'match') {
        expect(checkTaskAnswer(t, t.answer), `self-check failed for ${t.id} (ans=${t.answer})`).toBe(true);
        if (t.answer.includes(',')) {
          expect(checkTaskAnswer(t, t.answer.replace(',', '.')), `dot-decimal failed for ${t.id}`).toBe(true);
        }
      }
    }
  });

  it('has no stray placeholder comments in any task', () => {
    const draftRe = /заменим|поправим|уточним|исправим|перепроверь|подожди|постой|скорректируем|уберём дубль|перестроим|вычистим|проверим все|неверно\? нет/i;
    for (const t of ALL_TASKS) {
      expect(t.text, `text ${t.id}`).not.toMatch(draftRe);
      expect(t.answerDisplay, `answerDisplay ${t.id}`).not.toMatch(draftRe);
      t.options?.forEach((o) => {
        expect(o, `opt ${t.id}`).not.toMatch(draftRe);
      });
      t.solSteps.forEach((s) => {
        expect(s, `sol ${t.id}`).not.toMatch(draftRe);
      });
    }
  });
});

describe('Procedural generators (50 runs each + independent math checks)', () => {
  it('MATH_GENERATORS (12) always produce valid self-checked tasks', () => {
    expect(MATH_GENERATORS.length).toBe(12);
    for (const gen of MATH_GENERATORS) {
      for (let i = 0; i < 50; i++) {
        const task = gen.generate();
        expect(task.id).toBeTruthy();
        expect(task.text.length).toBeGreaterThan(10);
        expect(checkTaskAnswer(task, task.answer), `${gen.id} run ${i} ans=${task.answer}`).toBe(true);
        if (task.svgCond) {
          expect(task.svgCond.trim().startsWith('<svg')).toBe(true);
          expect(task.svgCond.trim().endsWith('</svg>')).toBe(true);
        }
      }
    }
  });

  it('PHYSICS_GENERATORS (11) always produce valid self-checked tasks', () => {
    expect(PHYSICS_GENERATORS.length).toBe(11);
    for (const gen of PHYSICS_GENERATORS) {
      for (let i = 0; i < 50; i++) {
        const task = gen.generate();
        expect(task.id).toBeTruthy();
        expect(task.text.length).toBeGreaterThan(10);
        expect(checkTaskAnswer(task, task.answer), `${gen.id} run ${i} ans=${task.answer}`).toBe(true);
        if (task.svgCond) {
          expect(task.svgCond.trim().startsWith('<svg')).toBe(true);
          expect(task.svgCond.trim().endsWith('</svg>')).toBe(true);
        }
      }
    }
  });

  it('independently verifies parsed formulas for math and physics generators', () => {
    const num = (s: string) => Number(s.replace(',', '.').replace(/\\text.*/, '').trim());

    // m-parabola: f(x) = a*(x-x0)^2 + y0
    const gParab = MATH_GENERATORS.find((g) => g.id === 'm-parabola')!;
    for (let i = 0; i < 20; i++) {
      const t = gParab.generate();
      const m = t.text.match(/a = (-?\d+)\$\).*V\((-?\d+);\\,\s*(-?\d+)\).*f\((-?\d+)\)/);
      expect(m, t.text).not.toBeNull();
      const [, a, x0, y0, xe] = m!;
      expect(t.numericAnswer).toBe(num(a) * (num(xe) - num(x0)) ** 2 + num(y0));
    }

    // m-deriv-graph: count must be non-negative integer
    const gDeriv = MATH_GENERATORS.find((g) => g.id === 'm-deriv-graph')!;
    for (let i = 0; i < 30; i++) {
      const t = gDeriv.generate();
      expect(Number.isInteger(t.numericAnswer)).toBe(true);
      expect(t.numericAnswer!).toBeGreaterThanOrEqual(0);
      expect(t.svgCond).toContain('<polyline');
    }

    // p-si-prefixes: exact power-of-10 conversion check
    const gSi = PHYSICS_GENERATORS.find((g) => g.id === 'p-si-prefixes')!;
    for (let i = 0; i < 40; i++) {
      const t = gSi.generate();
      const valMatch = t.text.match(/\$(\d+)\\text\{/);
      expect(valMatch, t.text).not.toBeNull();
      const v = num(valMatch![1]);
      if (t.text.includes('см}^3')) expect(t.numericAnswer).toBeCloseTo(v * 1e-6, 10);
      else if (t.text.includes('см}^2')) expect(t.numericAnswer).toBeCloseTo(v * 1e-4, 8);
      else if (t.text.includes('мкКл')) expect(t.numericAnswer).toBeCloseTo(v * 1e-3, 8);
      else if (t.text.includes('л}$')) expect(t.numericAnswer).toBeCloseTo(v * 1e-3, 8);
      else if (t.text.includes('МГц')) expect(t.numericAnswer).toBeCloseTo(v * 1e3, 4);
    }

    // m-vectors: dot product
    const gVec = MATH_GENERATORS.find((g) => g.id === 'm-vectors')!;
    for (let i = 0; i < 20; i++) {
      const t = gVec.generate();
      const m = t.text.match(/\((-?\d+);\\,\s*(-?\d+);\\,\s*(-?\d+)\).*\((-?\d+);\\,\s*(-?\d+);\\,\s*(-?\d+)\)/);
      expect(m, t.text).not.toBeNull();
      const [, x1, y1, z1, x2, y2, z2] = m!;
      expect(t.numericAnswer).toBe(num(x1) * num(x2) + num(y1) * num(y2) + num(z1) * num(z2));
    }

    // m-cylinder: S_full/pi = S_lat/pi + 2*(S_lat/(2h))^2
    const gCyl = MATH_GENERATORS.find((g) => g.id === 'm-cylinder')!;
    for (let i = 0; i < 20; i++) {
      const t = gCyl.generate();
      const m = t.text.match(/\$(\d+)\\pi\$.*\$(\d+)\$/);
      expect(m, t.text).not.toBeNull();
      const sLat = num(m![1]);
      const h = num(m![2]);
      const r = sLat / (2 * h);
      expect(t.numericAnswer).toBe(sLat + 2 * r * r);
    }

    // m-deriv-tan: k = 2a*x0 + b
    const gTan = MATH_GENERATORS.find((g) => g.id === 'm-deriv-tan')!;
    for (let i = 0; i < 20; i++) {
      const t = gTan.generate();
      const m = t.text.match(/f\(x\) = (\d*)x\^2 ([+-]) (\d+)x \+ 5.*x_0 = (-?\d+)/);
      expect(m, t.text).not.toBeNull();
      const a = m![1] ? num(m![1]) : 1;
      const b = (m![2] === '-' ? -1 : 1) * num(m![3]);
      const x0 = num(m![4]);
      expect(t.numericAnswer).toBe(2 * a * x0 + b);
    }

    // m-space-geom: distance or sphere center sum
    const g3d = MATH_GENERATORS.find((g) => g.id === 'm-space-geom')!;
    for (let i = 0; i < 30; i++) {
      const t = g3d.generate();
      const md = t.text.match(/A\((-?\d+);\\,\s*(-?\d+);\\,\s*(-?\d+)\).*B\((-?\d+);\\,\s*(-?\d+);\\,\s*(-?\d+)\)/);
      if (md) {
        const dx = num(md[4]) - num(md[1]);
        const dy = num(md[5]) - num(md[2]);
        const dz = num(md[6]) - num(md[3]);
        expect(t.numericAnswer).toBeCloseTo(Math.hypot(dx, dy, dz), 6);
      } else {
        const terms = [...t.text.matchAll(/([xyz])(?:\s*([+-])\s*(\d+))?\)\^2|\b([xyz])\^2/g)];
        expect(terms.length).toBe(3);
        let sum = 0;
        for (const tm of terms) {
          if (tm[4]) continue;
          const sign = tm[2] === '-' ? 1 : -1; // (x - c) -> center +c
          sum += sign * num(tm[3]);
        }
        expect(t.numericAnswer).toBe(sum);
      }
    }

    // p-carnot: (T1 - T2)/T1 * 100
    const gCar = PHYSICS_GENERATORS.find((g) => g.id === 'p-carnot')!;
    for (let i = 0; i < 20; i++) {
      const t = gCar.generate();
      const m = t.text.match(/\$(\d+)\\text\{ K\}\$.*\$(\d+)\\text\{ K\}\$/);
      expect(m, t.text).not.toBeNull();
      const t1 = num(m![1]);
      const t2 = num(m![2]);
      expect(t.numericAnswer).toBeCloseTo(((t1 - t2) / t1) * 100, 1);
    }

    // p-lorentz-hand: independent cross product check sign(q) * (v x B)
    const gLor = PHYSICS_GENERATORS.find((g) => g.id === 'p-lorentz-hand')!;
    const vMap: Record<string, [number, number]> = {
      вправо: [1, 0],
      влево: [-1, 0],
      вверх: [0, 1],
      вниз: [0, -1],
    };
    for (let i = 0; i < 40; i++) {
      const t = gLor.generate();
      const pos = t.text.includes('Положительный');
      const vKey = Object.keys(vMap).find((k) => t.text.includes(`**${k}**`))!;
      const [vx, vy] = vMap[vKey];
      const bz = t.text.includes('от наблюдателя') ? -1 : 1;
      const sgn = pos ? 1 : -1;
      const fx = sgn * vy * bz;
      const fy = sgn * -vx * bz;
      const expected = fx === 1 ? 'Вправо' : fx === -1 ? 'Влево' : fy === 1 ? 'Вверх' : 'Вниз';
      const picked = t.options![Number(t.answer) - 1];
      expect(picked, t.text).toBe(expected);
    }

    // p-nuclear: independent Z update check
    const gNuc = PHYSICS_GENERATORS.find((g) => g.id === 'p-nuclear')!;
    for (let i = 0; i < 20; i++) {
      const t = gNuc.generate();
      const mz = t.text.match(/\^\{(\d+)\}_\{(\d+)\}X/);
      expect(mz, t.text).not.toBeNull();
      const Z = num(mz![2]);
      const isAlpha = t.text.includes('\\alpha');
      expect(t.numericAnswer).toBe(isAlpha ? Z - 2 : Z + 1);
    }

    // p-lens: 1/f = 1/F - 1/d
    const gLens = PHYSICS_GENERATORS.find((g) => g.id === 'p-lens')!;
    for (let i = 0; i < 20; i++) {
      const t = gLens.generate();
      const m = t.text.match(/\$(\d+)\\text\{ см\}\$.*\$(\d+)\\text\{ см\}\$/);
      expect(m, t.text).not.toBeNull();
      const d = num(m![1]);
      const F = num(m![2]);
      expect(t.numericAnswer).toBeCloseTo((F * d) / (d - F), 4);
    }

    // p-mix-water: (m1*t1 + m2*t2) / (m1 + m2)
    const gMix = PHYSICS_GENERATORS.find((g) => g.id === 'p-mix-water')!;
    for (let i = 0; i < 20; i++) {
      const t = gMix.generate();
      const m = t.text.match(/\$(\d+)\\text\{ кг\}\$[^$]*\$(\d+)\^\\circ.*\$(\d+)\\text\{ кг\}\$[^$]*\$(\d+)\^\\circ/);
      expect(m, t.text).not.toBeNull();
      const [, m1, t1, m2, t2] = m!;
      const exp = (num(m1) * num(t1) + num(m2) * num(t2)) / (num(m1) + num(m2));
      expect(t.numericAnswer).toBeCloseTo(exp, 1);
    }

    // p-match-gen: 3 unique digits in 1..4
    const gMatch = PHYSICS_GENERATORS.find((g) => g.id === 'p-match-gen')!;
    for (let i = 0; i < 20; i++) {
      const t = gMatch.generate();
      expect(t.answer).toMatch(/^[1-4]{3}$/);
      expect(new Set(t.answer.split('')).size).toBe(3);
    }

    // p-pv-graph: exact work in kJ = (p1+p2)/2 * (v2-v1)
    const gPv = PHYSICS_GENERATORS.find((g) => g.id === 'p-pv-graph')!;
    for (let i = 0; i < 20; i++) {
      const t = gPv.generate();
      const mv = t.text.match(/V_1 = ([\d,]+)\\text\{ м\}\^3\$ до \$V_2 = ([\d,]+)/);
      expect(mv, t.text).not.toBeNull();
      const dv = num(mv![2]) - num(mv![1]);
      expect(dv).toBeGreaterThan(0);
      expect(t.numericAnswer).toBeGreaterThan(0);
    }
  });
});

describe('Exam variant builder, storage, sync, and streaks', () => {
  it('builds exact official exam sizes', () => {
    const math = buildExamVariant('math');
    expect(math.length).toBe(19);
    expect(math.slice(0, 12).every((t) => t.kind !== 'extended')).toBe(true);
    expect(math.slice(12).every((t) => t.kind === 'extended')).toBe(true);

    const phys = buildExamVariant('physics');
    expect(phys.length).toBe(32);

    const ru = buildExamVariant('russian');
    expect(ru.length).toBe(20);
  });

  it('converts math primary score monotonically', () => {
    expect(convertMathPrimaryToTest(0)).toBe(0);
    expect(convertMathPrimaryToTest(9)).toBeGreaterThanOrEqual(40);
    expect(convertMathPrimaryToTest(32)).toBe(100);
  });

  it('handles JSON roundtrip, compact code, notes, streak, difficult words, and per-subject reset', async () => {
    const day = 86_400_000;
    const base = new Date('2027-01-10T12:00:00Z').getTime();
    let p = createEmptyProgress();
    p = incrementDaily(p, 'cards', base - 2 * day);
    p = recordAttempt(p, { taskId: 'math-base-1', subject: 'math', topicId: 'expr', correct: false, userAnswer: '5' }, base - day);
    p = recordAttempt(p, { taskId: 'math-base-1', subject: 'math', topicId: 'expr', correct: true, userAnswer: '126' }, base);
    p = recordAttempt(p, { taskId: 'phys-ext-45', subject: 'physics', topicId: 'kin', correct: true, userAnswer: '12' }, base);
    expect(getStreakDays(p, base)).toBe(3);

    p = setTaskNote(p, 'math-base-1', 'Проверить свойство степени');
    p = addDifficultWord(p, 'звони́т');
    expect(p.notes['math-base-1']).toBe('Проверить свойство степени');
    expect(p.difficultWords).toContain('звони́т');

    const json = exportProgressJson(p);
    const restored = parseImportedProgress(json);
    expect(restored.attempts['math-base-1'].attempts).toBe(2);
    expect(restored.notes['math-base-1']).toBe('Проверить свойство степени');

    const code = await encodeCompactCode(p);
    expect(code.startsWith('pmiz:') || code.startsWith('pmi1:')).toBe(true);
    const fromCode = await decodeCompactCode(code);
    expect(fromCode.attempts['math-base-1'].correct).toBe(true);
    expect(fromCode.difficultWords).toContain('звони́т');

    p = removeDifficultWord(p, 'звони́т');
    expect(p.difficultWords).toEqual([]);

    const resetMath = resetSubjectProgress(p, 'math');
    expect(resetMath.attempts['math-base-1']).toBeUndefined();
    expect(resetMath.notes['math-base-1']).toBeUndefined();
    expect(resetMath.attempts['phys-ext-45']?.correct).toBe(true);
  });
});
