import { describe, expect, it } from 'vitest';
import { ALL_TASKS, buildExamVariant, TASKS_BY_SUBJECT } from '../data';
import { FLASHCARDS } from '../data/flashcards';
import { MATH_GENERATORS } from '../generators/mathGenerators';
import { PHYSICS_GENERATORS } from '../generators/physicsGenerators';
import { checkTaskAnswer } from '../utils/answerCheck';
import { convertMathPrimaryToTest } from '../config/examConfig';
import { createEmptyProgress, exportProgressJson, parseImportedProgress, recordAttempt } from '../utils/storage';

describe('Task banks integrity', () => {
  it('contains expected full bank counts', () => {
    expect(TASKS_BY_SUBJECT.math.length).toBe(100);
    expect(TASKS_BY_SUBJECT.physics.length).toBe(96);
    expect(TASKS_BY_SUBJECT.russian.length).toBe(200);
    expect(ALL_TASKS.length).toBe(396);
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
    const draftRe = /заменим|поправим|уточним|исправим|перепроверь|подожди|постой|скорректируем|уберём дубль/i;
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

describe('Procedural generators (50 runs each)', () => {
  it('MATH_GENERATORS always produce valid self-checked tasks', () => {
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

  it('PHYSICS_GENERATORS always produce valid self-checked tasks', () => {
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
});

describe('Exam variant builder and storage', () => {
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

  it('roundtrips progress JSON and updates spaced repetition interval', () => {
    let p = createEmptyProgress();
    p = recordAttempt(p, { taskId: 'math-base-1', subject: 'math', topicId: 'expr', correct: false, userAnswer: '5' }, 1000);
    expect(p.attempts['math-base-1'].intervalDays).toBe(0);
    p = recordAttempt(p, { taskId: 'math-base-1', subject: 'math', topicId: 'expr', correct: true, userAnswer: '126' }, 2000);
    expect(p.attempts['math-base-1'].correct).toBe(true);
    const json = exportProgressJson(p);
    const restored = parseImportedProgress(json);
    expect(restored.attempts['math-base-1'].attempts).toBe(2);
  });
});
