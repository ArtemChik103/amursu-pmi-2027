import type { ExamRecord, ProgressState, SubjectId, TaskAttempt } from '../types';

const STORAGE_KEY = 'amursu-pmi-2027-progress-v1';

export function createEmptyProgress(): ProgressState {
  return {
    version: 1,
    attempts: {},
    bookmarks: [],
    examHistory: [],
    flashcardStats: {},
    targetTotalScore: 225,
    notes: {},
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      version: 1,
      attempts: parsed.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      flashcardStats: parsed.flashcardStats && typeof parsed.flashcardStats === 'object' ? parsed.flashcardStats : {},
      targetTotalScore:
        typeof parsed.targetTotalScore === 'number' && parsed.targetTotalScore >= 121 && parsed.targetTotalScore <= 300
          ? parsed.targetTotalScore
          : 225,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordAttempt(
  state: ProgressState,
  params: { taskId: string; subject: SubjectId; topicId: string; correct: boolean; userAnswer: string },
  now = Date.now()
): ProgressState {
  const prev: TaskAttempt | undefined = state.attempts[params.taskId];
  const dayMs = 86_400_000;
  let intervalDays = 1;
  if (params.correct) {
    intervalDays = prev ? Math.min(30, Math.max(1, prev.correct ? prev.intervalDays * 2 : 1)) : 2;
  } else {
    intervalDays = 0; // review immediately
  }
  const next: TaskAttempt = {
    taskId: params.taskId,
    subject: params.subject,
    topicId: params.topicId,
    correct: params.correct,
    userAnswer: params.userAnswer,
    attempts: (prev?.attempts ?? 0) + 1,
    lastSeenAt: now,
    nextReviewAt: now + intervalDays * dayMs,
    intervalDays,
  };
  return {
    ...state,
    attempts: {
      ...state.attempts,
      [params.taskId]: next,
    },
  };
}

export function toggleBookmark(state: ProgressState, taskId: string): ProgressState {
  const exists = state.bookmarks.includes(taskId);
  return {
    ...state,
    bookmarks: exists ? state.bookmarks.filter((id) => id !== taskId) : [...state.bookmarks, taskId],
  };
}

export function addExamRecord(state: ProgressState, record: ExamRecord): ProgressState {
  return {
    ...state,
    examHistory: [record, ...state.examHistory].slice(0, 50),
  };
}

export function exportProgressJson(state: ProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedProgress(jsonText: string): ProgressState {
  const parsed = JSON.parse(jsonText) as Partial<ProgressState>;
  if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
    throw new Error('Файл не похож на резервную копию прогресса (ожидается version: 1).');
  }
  return {
    version: 1,
    attempts: parsed.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.filter((x) => typeof x === 'string') : [],
    examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    flashcardStats: parsed.flashcardStats && typeof parsed.flashcardStats === 'object' ? parsed.flashcardStats : {},
    targetTotalScore:
      typeof parsed.targetTotalScore === 'number' && parsed.targetTotalScore >= 121 && parsed.targetTotalScore <= 300
        ? parsed.targetTotalScore
        : 225,
    notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
  };
}
