import type { SubjectConfig, SubjectId } from '../types';

/**
 * Single source of truth for AmurSU 01.03.02 PMI admission rules (base SPO 09.02.07).
 * Baseline: 2026/2027 campaign. Re-check after 20.01.2027 / 15.04.2027 / 01.06.2027!
 */
export const EXAM_META = {
  university: 'АмГУ',
  programCode: '01.03.02',
  programName: 'Прикладная математика и информатика',
  spoCode: '09.02.07',
  spoName: 'Информационные системы и программирование',
  campaignYear: 2027,
  baselineYear: '2026/2027',
  seatsBudgetTotal: 19,
  seatsBudgetGeneral: 15,
  seatsSpecialQuota: 2,
  seatsSeparateQuota: 2,
  seatsTargetQuota: 0,
  seatsPaidTotal: 15,
  seatsPaidGeneral: 5,
  seatsPaidForeign: 10,
  tuitionPerYear: 199700,
  dormPlaces: 381,
  recheckDates: [
    { date: '20.01.2027', what: 'Правила приёма, программы ВИ, мин. баллы, ИД, общежитие' },
    { date: '15.04.2027', what: 'Точное число бюджетных и платных мест, шаблон договора' },
    { date: '01.06.2027', what: 'Места в общежитии и точное расписание экзаменов 2027 г.' },
  ],
  estimatedExamDates: {
    math: '2027-07-16',
    physics: '2027-07-20',
    russian: '2027-07-13',
  } as Record<SubjectId, string>,
  contacts: {
    address: 'г. Благовещенск, Игнатьевское шоссе, д. 21, каб. 120',
    phone: '8 (4162) 234-560, 234-567',
    hotline: '8 (800) 234-5-104',
    email: 'priem@amursu.ru',
    messenger: '8 914 538-03-21',
  },
};

export const SUBJECTS: Record<SubjectId, SubjectConfig> = {
  math: {
    id: 'math',
    priority: 1,
    name: 'Элементы высшей математики',
    shortName: 'Математика',
    egeEquivalent: 'Профильная математика ЕГЭ (база 2016–2021 + графики и векторы 2024+)',
    totalQuestions: 19,
    durationMin: 235,
    minScore: 40,
    maxScore: 100,
    formatSummary: '8 базовых (краткий ответ) + 4 повышенных (краткий) + 7 развёрнутых (№ 13–19)',
    keyRules: [
      'Ответы в Ч. 1 и № 9–12 — только целое число или конечная десятичная дробь.',
      'Формул тригонометрии на бланке НЕТ — учи формулы приведения и двойного угла наизусть.',
      'В Ч. 2 пиши решения синей или чёрной ручкой (не красной/зелёной), не пропускай шаги.',
      'При дистанционной сдаче сканы № 13–19 загружаются внутри 235 минут.',
    ],
    calculatorAllowed: 'Простой (не телефон)',
    formulasProvided: 'Нет (тригонометрию учить)',
    draftRule: 'Не проверяется и не прикрепляется',
  },
  physics: {
    id: 'physics',
    priority: 2,
    name: 'Прикладная физика',
    shortName: 'Физика',
    egeEquivalent: 'Физика ЕГЭ (база 2018–2021, без развёрнутой письменной части)',
    totalQuestions: 32,
    durationMin: 180,
    minScore: 41,
    maxScore: 100,
    minScoreNote: 'В старой PDF-программе 2021 г. указан порог 36, в документах 2026/2027 — 41.',
    formatSummary: '24 задания общего уровня + 8 повышенной трудности (всё в тесте)',
    keyRules: [
      'Для СПО отдельной внутренней «Информатики» нет — сдаётся Прикладная физика (Информатика 46 только по ЕГЭ).',
      'Константы даны в начале теста, готовых формул НЕТ.',
      'Единицы измерения в ответ НЕ вводи, но проверяй не-СИ в условии (км/ч, см, мкм, мДж, кДж).',
      'При онлайн-сдаче никакие файлы/сканы прикреплять не нужно.',
    ],
    calculatorAllowed: 'Простой (не инженерный)',
    formulasProvided: 'Только константы',
    draftRule: 'Выдадут на экзамене',
  },
  russian: {
    id: 'russian',
    priority: 3,
    name: 'Русский язык в профессиональной коммуникации',
    shortName: 'Русский',
    egeEquivalent: 'Тест по орфоэпии, лексике, стилям, орфографии, морфологии и синтаксису',
    totalQuestions: 20,
    durationMin: 35,
    minScore: 40,
    maxScore: 100,
    minScoreNote: '8 правильных ответов из 20 = 40 баллов (по 5 баллов за вопрос).',
    formatSummary: '20 вопросов с выбором ответа; в каждом ровно 1 правильный',
    keyRules: [
      'Каждый правильный ответ даёт ровно 5 баллов (порог 40 = 8 верных).',
      'Вписывать ничего не нужно — только выбор одного варианта из четырёх.',
      'Внимательно читай «верно» vs «неверно», «построение» vs «запятые», «проверяемая» vs «чередующаяся».',
      'Не завершай тест досрочно — перепроверь ответы в оставшиеся минуты.',
    ],
    calculatorAllowed: 'Не нужен',
    formulasProvided: 'Не применимо',
    draftRule: 'Обычно не требуется',
  },
};

export const SUBJECT_ORDER: SubjectId[] = ['math', 'physics', 'russian'];

/**
 * Rough primary -> secondary score conversion matching Rosobrnadzor scale style (used for math simulator).
 * Math: 1-12 = 1 pt each (12 primary), 13-19 = 2,2,2,3,3,4,4 = 20 primary (total 32 primary -> 100).
 * Benchmark values match known 2019–2021 scale (6 primary ≈ 32, 7 ≈ 39, 8 ≈ 40–45, 12 ≈ 62, 18 ≈ 78, 25 ≈ 92, 32 = 100).
 */
export function convertMathPrimaryToTest(primary: number): number {
  const table: Record<number, number> = {
    0: 0, 1: 5, 2: 9, 3: 14, 4: 18, 5: 23, 6: 27, 7: 33, 8: 39,
    9: 45, 10: 50, 11: 56, 12: 62, 13: 68, 14: 70, 15: 72, 16: 74,
    17: 76, 18: 78, 19: 80, 20: 82, 21: 84, 22: 86, 23: 88, 24: 90,
    25: 92, 26: 94, 27: 96, 28: 98, 29: 99, 30: 100, 31: 100, 32: 100,
  };
  const clamped = Math.max(0, Math.min(32, Math.round(primary)));
  return table[clamped] ?? 0;
}

export function getMathTaskPoints(isPart2: boolean | undefined, topicId: string): number {
  if (!isPart2) return 1;
  if (topicId === 'p2hard') return 3;
  if (topicId === 'p2geom') return 3;
  return 2;
}
