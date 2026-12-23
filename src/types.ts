export type SubjectId = 'math' | 'physics' | 'russian';

export type AppMode =
  | 'overview'
  | 'today'
  | 'practice'
  | 'generator'
  | 'exam'
  | 'flashcards'
  | 'mistakes'
  | 'reference';

export type TaskDifficulty = 'base' | 'mid' | 'hard';

export type TaskSourceTag = 'pdf' | 'video' | 'bank' | 'generated';

export type TaskKind = 'input' | 'mcq' | 'extended' | 'match';

export interface TopicSection {
  id: string;
  tag: string;
  short: string;
  title: string;
  desc: string;
}

export interface TaskItem {
  id: string;
  num: number;
  subject: SubjectId;
  topicId: string;
  diff: TaskDifficulty;
  diffLabel: string;
  kind: TaskKind;
  kindLabel?: string;
  source: TaskSourceTag;
  text: string;
  options?: string[];
  /** 1-based index for MCQ or canonical string answer for input/match */
  answer: string;
  /** Acceptable equivalent answers (e.g. "0,12" and "0.12") */
  accept?: string[];
  /** Numeric tolerance for generated/numeric tasks */
  numericAnswer?: number;
  tolerance?: number;
  answerDisplay: string;
  hint?: string;
  trap?: string;
  solSteps: string[];
  check?: string;
  svgCond?: string;
  svgCondCap?: string;
  svgSol?: string;
  svgSolCap?: string;
  /** Optional unit label displayed next to input box (never typed by student) */
  unitHint?: string;
  /** True for Part II math tasks (13–19 style) */
  isPart2?: boolean;
  /** Optional Russian trap tag for targeted filtering */
  trapTag?: 'verno' | 'synt-vs-punct' | 'root-type' | 'ortho-pair' | 'forms';
  /** Optional keyword/word saved into personal difficult dictionary on error */
  wordKey?: string;
}

export interface TaskAttempt {
  taskId: string;
  subject: SubjectId;
  topicId: string;
  correct: boolean;
  userAnswer: string;
  attempts: number;
  lastSeenAt: number;
  /** Simple spaced repetition interval in days */
  nextReviewAt: number;
  intervalDays: number;
}

export interface ExamRecord {
  id: string;
  subject: SubjectId;
  finishedAt: number;
  durationSec: number;
  score: number;
  maxScore: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  missedTaskIds: string[];
}

export interface DailyEntry {
  tasks: number;
  cards: number;
}

export interface ProgressState {
  version: number;
  attempts: Record<string, TaskAttempt>;
  bookmarks: string[];
  examHistory: ExamRecord[];
  flashcardStats: Record<string, { known: boolean; seen: number; updatedAt: number }>;
  targetTotalScore: number;
  notes: Record<string, string>;
  dailyLog?: Record<string, DailyEntry>;
  dailyGoal?: DailyEntry;
  examDates?: Record<SubjectId, string>;
  difficultWords?: string[];
}

export interface FlashcardItem {
  id: string;
  subject: SubjectId;
  category: string;
  front: string;
  back: string;
  extra?: string;
}

export interface SubjectConfig {
  id: SubjectId;
  priority: number;
  name: string;
  shortName: string;
  egeEquivalent: string;
  totalQuestions: number;
  durationMin: number;
  minScore: number;
  maxScore: number;
  minScoreNote?: string;
  formatSummary: string;
  keyRules: string[];
  calculatorAllowed: string;
  formulasProvided: string;
  draftRule: string;
}
