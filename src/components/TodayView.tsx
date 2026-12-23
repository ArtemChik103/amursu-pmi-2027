import { useMemo, useState } from 'react';
import { CalendarClock, Flame, Play, RefreshCw, Target, Zap } from 'lucide-react';
import { SUBJECT_ORDER, SUBJECTS } from '../config/examConfig';
import { ALL_TASKS } from '../data';
import { getStreakDays, getTodayKey } from '../utils/storage';
import type { AppMode, ProgressState, SubjectId, TaskItem } from '../types';
import { TaskCard } from './TaskCard';

interface TodayViewProps {
  progress: ProgressState;
  onUpdateProgress: (updater: (prev: ProgressState) => ProgressState) => void;
  onRecord: (taskId: string, subject: SubjectId, topicId: string, correct: boolean, userAnswer: string) => void;
  onToggleBookmark: (taskId: string) => void;
  onSetNote: (taskId: string, note: string) => void;
  onStartMiniExam: (subject: SubjectId) => void;
  onNavigate: (mode: AppMode, subject?: SubjectId) => void;
}

function daysUntil(dateIso: string): number {
  const target = new Date(`${dateIso}T09:00:00`).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.max(0, Math.ceil((target - Date.now()) / 86_400_000));
}

export function TodayView({
  progress,
  onUpdateProgress,
  onRecord,
  onToggleBookmark,
  onSetNote,
  onStartMiniExam,
  onNavigate,
}: TodayViewProps) {
  const [queueMode, setQueueMode] = useState(false);
  const [queueIdx, setQueueIdx] = useState(0);

  const todayKey = getTodayKey();
  const todayStats = progress.dailyLog?.[todayKey] ?? { tasks: 0, cards: 0 };
  const goal = progress.dailyGoal ?? { tasks: 15, cards: 10 };
  const streak = getStreakDays(progress);

  const taskPct = Math.min(100, Math.round((todayStats.tasks / Math.max(1, goal.tasks)) * 100));
  const cardPct = Math.min(100, Math.round((todayStats.cards / Math.max(1, goal.cards)) * 100));

  const dueQueue = useMemo<TaskItem[]>(() => {
    const now = Date.now();
    const dueIds = Object.values(progress.attempts)
      .filter((a) => !a.correct || a.nextReviewAt <= now)
      .sort((a, b) => {
        if (a.correct !== b.correct) return a.correct ? 1 : -1;
        return a.nextReviewAt - b.nextReviewAt;
      })
      .map((a) => a.taskId);
    const byId = new Map(ALL_TASKS.map((t) => [t.id, t]));
    const items = dueIds.map((id) => byId.get(id)).filter((t): t is TaskItem => Boolean(t));
    // If queue has fewer than 5 items, suggest fresh unsolved tasks balanced across subjects
    if (items.length < 5) {
      const seen = new Set(items.map((t) => t.id));
      for (const sid of SUBJECT_ORDER) {
        const unsolved = ALL_TASKS.filter((t) => t.subject === sid && !progress.attempts[t.id] && !seen.has(t.id));
        for (const u of unsolved.slice(0, 3)) {
          items.push(u);
          seen.add(u.id);
        }
      }
    }
    return items.slice(0, 20);
  }, [progress.attempts]);

  const errorsCount = Object.values(progress.attempts).filter((a) => !a.correct).length;
  const dueOnlyCount = Object.values(progress.attempts).filter((a) => !a.correct || a.nextReviewAt <= Date.now()).length;
  const safeIdx = dueQueue.length ? Math.min(queueIdx, dueQueue.length - 1) : 0;
  const currentTask = dueQueue[safeIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-2xl font-bold tracking-tight text-ink">
            План на сегодня
          </h1>
          <p className="mt-1 text-sm text-muted">
            Интервальное повторение по расписанию, дневная цель и быстрый старт мини-пробников.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2">
          <Flame className={`h-5 w-5 ${streak > 0 ? 'text-[var(--warn)]' : 'text-muted'}`} aria-hidden="true" />
          <div>
            <div className="tnum text-sm font-bold text-ink">{streak} дн.</div>
            <div className="text-xs text-muted">серия подряд</div>
          </div>
        </div>
      </div>

      {/* Countdown cards to estimated 2027 exam dates */}
      <section className="rounded-xl border border-line bg-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
            <CalendarClock className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            Обратный отсчёт до экзаменов (ориентир 2027 — отредактируй после 01.06.2027)
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {SUBJECT_ORDER.map((sid) => {
            const iso = progress.examDates?.[sid] ?? '2027-07-16';
            const days = daysUntil(iso);
            return (
              <div key={sid} data-subject={sid} className="rounded-lg border border-line bg-canvas p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--subject-accent)]">{SUBJECTS[sid].shortName}</span>
                  <span className="tnum text-xl font-bold text-ink">{days} дн.</span>
                </div>
                <label className="mt-2 flex items-center justify-between gap-2 text-xs text-muted">
                  <span>Дата ВИ:</span>
                  <input
                    type="date"
                    value={iso}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
                      onUpdateProgress((prev) => ({
                        ...prev,
                        examDates: { ...(prev.examDates ?? { math: '2027-07-16', physics: '2027-07-20', russian: '2027-07-13' }), [sid]: val },
                      }));
                    }}
                    className="rounded border border-line bg-surface px-2 py-0.5 text-xs text-ink"
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily goal rings/bars + editable goal */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Target className="h-4 w-4 text-accent" aria-hidden="true" />
              Дневная цель ({todayKey})
            </h2>
            <span className="tnum text-xs font-semibold text-muted">
              {taskPct >= 100 && cardPct >= 100 ? 'Выполнена!' : 'В процессе'}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Задачи</span>
                <label className="inline-flex items-center gap-1 text-muted">
                  <strong className="tnum text-ink">{todayStats.tasks}</strong> /
                  <input
                    type="number"
                    min={1}
                    max={200}
                    aria-label="Дневная цель по задачам"
                    value={goal.tasks}
                    onChange={(e) =>
                      onUpdateProgress((p) => ({
                        ...p,
                        dailyGoal: { tasks: Math.max(1, Math.min(200, Number(e.target.value) || 15)), cards: p.dailyGoal?.cards ?? 10 },
                      }))
                    }
                    className="tnum w-14 rounded border border-line bg-canvas px-1.5 py-0.5 text-xs font-semibold text-ink"
                  />
                </label>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-subtle">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${taskPct}%` }} />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Карточки наизусть</span>
                <label className="inline-flex items-center gap-1 text-muted">
                  <strong className="tnum text-ink">{todayStats.cards}</strong> /
                  <input
                    type="number"
                    min={1}
                    max={200}
                    aria-label="Дневная цель по карточкам"
                    value={goal.cards}
                    onChange={(e) =>
                      onUpdateProgress((p) => ({
                        ...p,
                        dailyGoal: { tasks: p.dailyGoal?.tasks ?? 15, cards: Math.max(1, Math.min(200, Number(e.target.value) || 10)) },
                      }))
                    }
                    className="tnum w-14 rounded border border-line bg-canvas px-1.5 py-0.5 text-xs font-semibold text-ink"
                  />
                </label>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-subtle">
                <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: `${cardPct}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setQueueMode(true);
                setQueueIdx(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-white hover:opacity-90"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Запустить очередь ({dueQueue.length})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-subtle"
            >
              Повторить карточки
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">
            К срочному повторению: <strong className="tnum text-ink">{dueOnlyCount}</strong> (из них ошибок:{' '}
            <strong className="tnum text-[var(--bad)]">{errorsCount}</strong>).
          </p>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-ink">
            <Zap className="h-4 w-4 text-accent" aria-hidden="true" />
            Мини-пробники по слабым темам
          </h2>
          <p className="mb-3 text-xs text-muted">
            Короткий срез на 10–15 минут: сначала берутся задачи с ошибками и разделы с самым низким процентом.
          </p>
          <div className="space-y-2">
            {SUBJECT_ORDER.map((sid) => {
              const cfg = SUBJECTS[sid];
              const mins = sid === 'math' ? 15 : sid === 'physics' ? 12 : 10;
              return (
                <button
                  key={sid}
                  type="button"
                  data-subject={sid}
                  onClick={() => onStartMiniExam(sid)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-left text-sm font-semibold text-ink hover:border-[var(--subject-accent)] hover:bg-[var(--subject-soft)]"
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--subject-accent)]" />
                    <span className="truncate">{cfg.shortName}</span>
                  </span>
                  <span className="tnum shrink-0 whitespace-nowrap text-xs text-muted">8–10 зад. · {mins} мин</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Inline spaced repetition runner */}
      {queueMode && currentTask && (
        <section className="space-y-3 rounded-xl border border-accent bg-accent-soft/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-ink">
              Очередь повторения: задача {safeIdx + 1} из {dueQueue.length} ({SUBJECTS[currentTask.subject].shortName})
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeIdx >= dueQueue.length - 1}
                onClick={() => setQueueIdx((i) => i + 1)}
                className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Следующая
              </button>
              <button
                type="button"
                onClick={() => setQueueMode(false)}
                className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
              >
                Свернуть
              </button>
            </div>
          </div>
          <TaskCard
            task={currentTask}
            attempt={progress.attempts[currentTask.id]}
            bookmarked={progress.bookmarks.includes(currentTask.id)}
            note={progress.notes[currentTask.id] ?? ''}
            onNoteChange={(n) => onSetNote(currentTask.id, n)}
            onToggleBookmark={onToggleBookmark}
            onResult={(ok, ans) => onRecord(currentTask.id, currentTask.subject, currentTask.topicId, ok, ans)}
          />
        </section>
      )}
    </div>
  );
}
