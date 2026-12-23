import mathBase from './math_base.json';
import physicsBase from './physics_base.json';
import russianBase from './russian_base.json';
import { MATH_EXTRA_TASKS } from './mathExtra';
import { PHYSICS_EXTRA_TASKS } from './physicsExtra';
import { RUSSIAN_EXTRA_TASKS } from './russianExtra';
import { RUSSIAN_EXTRA_2_TASKS } from './russianExtra2';
import type { SubjectId, TaskItem, TopicSection } from '../types';

export const SECTIONS_BY_SUBJECT: Record<SubjectId, TopicSection[]> = {
  math: mathBase.sections as TopicSection[],
  physics: physicsBase.sections as TopicSection[],
  russian: russianBase.sections as TopicSection[],
};

export const TASKS_BY_SUBJECT: Record<SubjectId, TaskItem[]> = {
  math: [...(mathBase.tasks as TaskItem[]), ...MATH_EXTRA_TASKS],
  physics: [...(physicsBase.tasks as TaskItem[]), ...PHYSICS_EXTRA_TASKS],
  russian: [...(russianBase.tasks as TaskItem[]), ...RUSSIAN_EXTRA_TASKS, ...RUSSIAN_EXTRA_2_TASKS],
};

export const ALL_TASKS: TaskItem[] = [
  ...TASKS_BY_SUBJECT.math,
  ...TASKS_BY_SUBJECT.physics,
  ...TASKS_BY_SUBJECT.russian,
];

export function getTopicLabel(subject: SubjectId, topicId: string): string {
  return SECTIONS_BY_SUBJECT[subject].find((s) => s.id === topicId)?.short ?? topicId;
}

export function getTopicTag(subject: SubjectId, topicId: string): string {
  return SECTIONS_BY_SUBJECT[subject].find((s) => s.id === topicId)?.tag ?? topicId;
}

/**
 * Assemble a realistic timed exam variant per subject following AmurSU program structure:
 * - Math: 19 tasks (12 Part 1 short + 7 Part 2 extended)
 * - Physics: 32 tasks (24 general + 8 elevated/match/lab)
 * - Russian: 20 questions covering all 6 topics
 */
export function buildExamVariant(subject: SubjectId, seedRng = Math.random): TaskItem[] {
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(seedRng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const bank = TASKS_BY_SUBJECT[subject];
  const pick = (topicId: string, count: number, exclude = new Set<string>()): TaskItem[] => {
    const pool = shuffle(bank.filter((t) => t.topicId === topicId && !exclude.has(t.id)));
    const taken = pool.slice(0, count);
    taken.forEach((t) => exclude.add(t.id));
    return taken;
  };

  const used = new Set<string>();

  if (subject === 'math') {
    // 8 base + 4 mid (Part 1 = 12) + 7 extended (Part 2 = 7) = 19
    return [
      ...pick('expr', 2, used),
      ...pick('eq', 2, used),
      ...pick('prob', 2, used),
      ...pick('geom1', 2, used),
      ...pick('func', 1, used),
      ...pick('deriv', 1, used),
      ...pick('word', 2, used),
      // Part 2 (7 tasks: 2 trig/ineq + 2 geom + 3 econ/param/number)
      ...pick('p2eq', 2, used),
      ...pick('p2geom', 2, used),
      ...pick('p2hard', 3, used),
    ];
  }

  if (subject === 'physics') {
    // 32 tasks across all 8 sections (4 per section = 32)
    return [
      ...pick('kin', 4, used),
      ...pick('dyn', 4, used),
      ...pick('mkt', 4, used),
      ...pick('el', 4, used),
      ...pick('mag', 4, used),
      ...pick('osc', 4, used),
      ...pick('opt', 4, used),
      ...pick('qnt', 4, used),
    ];
  }

  // Russian: 20 questions balanced across R1..R6 (not pulling duplicate mock pool exclusively)
  const regular = bank.filter((t) => t.topicId !== 'mock');
  const pickReg = (topicId: string, count: number): TaskItem[] => {
    const pool = shuffle(regular.filter((t) => t.topicId === topicId && !used.has(t.id)));
    const taken = pool.slice(0, count);
    taken.forEach((t) => used.add(t.id));
    return taken;
  };
  return [
    ...pickReg('ortho', 3),
    ...pickReg('lex', 3),
    ...pickReg('style', 2),
    ...pickReg('spell', 4),
    ...pickReg('morph', 3),
    ...pickReg('synt', 5),
  ];
}
