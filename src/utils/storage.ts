import { ALL_TASKS } from '../data';
import { EXAM_META } from '../config/examConfig';
import type { DailyEntry, ExamRecord, ProgressState, SubjectId, TaskAttempt } from '../types';

const STORAGE_KEY = 'amursu-pmi-2027-progress-v1';

export function getTodayKey(now = Date.now()): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createEmptyProgress(): ProgressState {
  return {
    version: 1,
    attempts: {},
    bookmarks: [],
    examHistory: [],
    flashcardStats: {},
    targetTotalScore: 225,
    notes: {},
    dailyLog: {},
    dailyGoal: { tasks: 15, cards: 10 },
    examDates: { ...EXAM_META.estimatedExamDates },
    difficultWords: [],
  };
}

function normalizeProgress(parsed: Partial<ProgressState>): ProgressState {
  const defGoal: DailyEntry = { tasks: 15, cards: 10 };
  const rawGoal = parsed.dailyGoal;
  const dailyGoal: DailyEntry = {
    tasks: typeof rawGoal?.tasks === 'number' && rawGoal.tasks >= 1 && rawGoal.tasks <= 200 ? Math.round(rawGoal.tasks) : defGoal.tasks,
    cards: typeof rawGoal?.cards === 'number' && rawGoal.cards >= 1 && rawGoal.cards <= 200 ? Math.round(rawGoal.cards) : defGoal.cards,
  };
  const examDates: Record<SubjectId, string> = {
    math: typeof parsed.examDates?.math === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.examDates.math) ? parsed.examDates.math : EXAM_META.estimatedExamDates.math,
    physics: typeof parsed.examDates?.physics === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.examDates.physics) ? parsed.examDates.physics : EXAM_META.estimatedExamDates.physics,
    russian: typeof parsed.examDates?.russian === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.examDates.russian) ? parsed.examDates.russian : EXAM_META.estimatedExamDates.russian,
  };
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
    dailyLog: parsed.dailyLog && typeof parsed.dailyLog === 'object' ? parsed.dailyLog : {},
    dailyGoal,
    examDates,
    difficultWords: Array.isArray(parsed.difficultWords)
      ? Array.from(new Set(parsed.difficultWords.filter((w) => typeof w === 'string' && w.trim().length > 0)))
      : [],
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return normalizeProgress(parsed);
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

export function incrementDaily(state: ProgressState, kind: 'tasks' | 'cards', now = Date.now()): ProgressState {
  const key = getTodayKey(now);
  const log = state.dailyLog ?? {};
  const cur = log[key] ?? { tasks: 0, cards: 0 };
  return {
    ...state,
    dailyLog: {
      ...log,
      [key]: {
        ...cur,
        [kind]: cur[kind] + 1,
      },
    },
  };
}

export function getStreakDays(state: ProgressState, now = Date.now()): number {
  const log = state.dailyLog ?? {};
  let streak = 0;
  const dayMs = 86_400_000;
  // Allow streak to continue if user has activity today OR yesterday
  const todayKey = getTodayKey(now);
  const todayActive = (log[todayKey]?.tasks ?? 0) + (log[todayKey]?.cards ?? 0) > 0;
  let cursor = todayActive ? now : now - dayMs;
  for (let i = 0; i < 366; i++) {
    const k = getTodayKey(cursor);
    const entry = log[k];
    if (entry && entry.tasks + entry.cards > 0) {
      streak++;
      cursor -= dayMs;
    } else {
      break;
    }
  }
  return streak;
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
  const withAttempt: ProgressState = {
    ...state,
    attempts: {
      ...state.attempts,
      [params.taskId]: next,
    },
  };
  return incrementDaily(withAttempt, 'tasks', now);
}

export function toggleBookmark(state: ProgressState, taskId: string): ProgressState {
  const exists = state.bookmarks.includes(taskId);
  return {
    ...state,
    bookmarks: exists ? state.bookmarks.filter((id) => id !== taskId) : [...state.bookmarks, taskId],
  };
}

export function setTaskNote(state: ProgressState, taskId: string, note: string): ProgressState {
  const trimmed = note.slice(0, 1000);
  const nextNotes = { ...state.notes };
  if (!trimmed.trim()) delete nextNotes[taskId];
  else nextNotes[taskId] = trimmed;
  return {
    ...state,
    notes: nextNotes,
  };
}

export function addDifficultWord(state: ProgressState, word: string): ProgressState {
  const clean = word.trim();
  if (!clean) return state;
  const cur = state.difficultWords ?? [];
  if (cur.includes(clean)) return state;
  return { ...state, difficultWords: [clean, ...cur].slice(0, 200) };
}

export function removeDifficultWord(state: ProgressState, word: string): ProgressState {
  return {
    ...state,
    difficultWords: (state.difficultWords ?? []).filter((w) => w !== word),
  };
}

export function resetSubjectProgress(state: ProgressState, subject: SubjectId): ProgressState {
  const taskIds = new Set(ALL_TASKS.filter((t) => t.subject === subject).map((t) => t.id));
  const prefix = subject === 'math' ? 'fc-m' : subject === 'physics' ? 'fc-p' : 'fc-r';
  const nextAttempts: Record<string, TaskAttempt> = {};
  for (const [k, v] of Object.entries(state.attempts)) {
    if (v.subject !== subject) nextAttempts[k] = v;
  }
  const nextNotes: Record<string, string> = {};
  for (const [k, v] of Object.entries(state.notes)) {
    if (!taskIds.has(k)) nextNotes[k] = v;
  }
  const nextCards: ProgressState['flashcardStats'] = {};
  for (const [k, v] of Object.entries(state.flashcardStats)) {
    if (!k.startsWith(prefix)) nextCards[k] = v;
  }
  return {
    ...state,
    attempts: nextAttempts,
    bookmarks: state.bookmarks.filter((id) => !taskIds.has(id)),
    examHistory: state.examHistory.filter((r) => r.subject !== subject),
    flashcardStats: nextCards,
    notes: nextNotes,
    difficultWords: subject === 'russian' ? [] : state.difficultWords,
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
  return normalizeProgress(parsed);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Compact cross-device transfer string (`pmi1:` plain UTF-8 or `pmiz:` gzip base64url).
 */
export async function encodeCompactCode(state: ProgressState): Promise<string> {
  const raw = JSON.stringify(state);
  const utf8 = new TextEncoder().encode(raw);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(utf8);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      return `pmiz:${bytesToBase64Url(new Uint8Array(buf))}`;
    } catch {
      // Fallback to uncompressed UTF-8 base64url
    }
  }
  return `pmi1:${bytesToBase64Url(utf8)}`;
}

export async function decodeCompactCode(code: string): Promise<ProgressState> {
  const trimmed = code.trim();
  if (trimmed.startsWith('pmiz:')) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Браузер не поддерживает распаковку pmiz:. Используй JSON-файл.');
    }
    const bytes = base64UrlToBytes(trimmed.slice(5));
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    writer.write(bytes as unknown as BufferSource);
    writer.close();
    const txt = await new Response(ds.readable).text();
    return parseImportedProgress(txt);
  }
  if (trimmed.startsWith('pmi1:')) {
    const bytes = base64UrlToBytes(trimmed.slice(5));
    const txt = new TextDecoder().decode(bytes);
    return parseImportedProgress(txt);
  }
  throw new Error('Код должен начинаться с pmi1: или pmiz:.');
}
