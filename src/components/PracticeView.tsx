import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, RotateCcw } from 'lucide-react';
import { SECTIONS_BY_SUBJECT, TASKS_BY_SUBJECT } from '../data';
import { SUBJECTS } from '../config/examConfig';
import type { ProgressState, SubjectId, TaskItem } from '../types';
import { TaskCard } from './TaskCard';

interface PracticeViewProps {
  subject: SubjectId;
  initialTopic?: string;
  progress: ProgressState;
  onRecord: (taskId: string, topicId: string, correct: boolean, userAnswer: string) => void;
  onToggleBookmark: (taskId: string) => void;
  onSetNote: (taskId: string, note: string) => void;
  onlyMistakes?: boolean;
}

type TrapFilter = 'all' | 'verno' | 'synt-vs-punct' | 'root-type' | 'ortho-pair' | 'forms';

function matchesRussianTrap(task: TaskItem, trap: TrapFilter): boolean {
  if (trap === 'all') return true;
  if (task.trapTag === trap) return true;
  const txt = task.text.toLowerCase();
  if (trap === 'verno') return /верно|неверно|правильн|неправильн|ошибк/.test(txt);
  if (trap === 'synt-vs-punct') return /построени|запят|тире|двоеточи|пунктуац|ссп|спп|бсп|оборот/.test(txt);
  if (trap === 'root-type') return /череду|проверя|словарн|корн/.test(txt);
  if (trap === 'ortho-pair') return /нн|при-|пре-|не |ни |слитно|раздельно|дефис|ь|ъ/.test(txt);
  if (trap === 'forms') return /род|падеж|числит|склонен|спряжен|вид|наклонен/.test(txt);
  return true;
}

export function PracticeView({
  subject,
  initialTopic = 'all',
  progress,
  onRecord,
  onToggleBookmark,
  onSetNote,
  onlyMistakes = false,
}: PracticeViewProps) {
  const [topic, setTopic] = useState(initialTopic);
  const [diff, setDiff] = useState<'all' | 'base' | 'mid' | 'hard'>('all');
  const [source, setSource] = useState<'all' | 'pdf' | 'video' | 'bank'>('all');
  const [status, setStatus] = useState<'all' | 'unsolved' | 'wrong' | 'bookmarked' | 'noted' | 'solved'>(
    onlyMistakes ? 'wrong' : 'all'
  );
  const [trapFilter, setTrapFilter] = useState<TrapFilter>('all');
  const [shuffleOpts, setShuffleOpts] = useState(false);
  const [hideHints, setHideHints] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const sections = SECTIONS_BY_SUBJECT[subject];
  const allTasks = TASKS_BY_SUBJECT[subject];

  const filtered = useMemo(() => {
    return allTasks.filter((t) => {
      if (topic !== 'all' && t.topicId !== topic) return false;
      if (diff !== 'all' && t.diff !== diff) return false;
      if (source !== 'all' && t.source !== source) return false;
      if (subject === 'russian' && !matchesRussianTrap(t, trapFilter)) return false;
      const att = progress.attempts[t.id];
      if (status === 'unsolved' && att) return false;
      if (status === 'solved' && !att?.correct) return false;
      if (status === 'wrong' && (!att || att.correct)) return false;
      if (status === 'bookmarked' && !progress.bookmarks.includes(t.id)) return false;
      if (status === 'noted' && !(progress.notes[t.id] ?? '').trim()) return false;
      return true;
    });
  }, [allTasks, topic, diff, source, status, trapFilter, subject, progress.attempts, progress.bookmarks, progress.notes]);

  const safeIdx = filtered.length ? Math.min(activeIdx, filtered.length - 1) : 0;
  const currentTask = filtered[safeIdx];

  // ArrowLeft / ArrowRight navigation
  useEffect(() => {
    if (!filtered.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered.length]);

  const resetFilters = () => {
    setTopic('all');
    setDiff('all');
    setSource('all');
    setTrapFilter('all');
    setStatus(onlyMistakes ? 'wrong' : 'all');
    setActiveIdx(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-ink">
            {onlyMistakes ? `Работа над ошибками: ${SUBJECTS[subject].shortName}` : `Тренажёр: ${SUBJECTS[subject].shortName}`}
          </h1>
          <p className="text-xs text-muted">
            Найдено задач: <strong className="tnum text-ink">{filtered.length}</strong> из {allTasks.length}
            <span className="ml-2 hidden text-muted/80 sm:inline">
              · клавиши: <kbd className="rounded border border-line bg-subtle px-1 font-mono text-[10px]">←/→</kbd>{' '}
              <kbd className="rounded border border-line bg-subtle px-1 font-mono text-[10px]">1–4</kbd>{' '}
              <kbd className="rounded border border-line bg-subtle px-1 font-mono text-[10px]">H</kbd> подсказка{' '}
              <kbd className="rounded border border-line bg-subtle px-1 font-mono text-[10px]">S</kbd> разбор
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-ink">
            <input
              type="checkbox"
              checked={shuffleOpts}
              onChange={(e) => setShuffleOpts(e.target.checked)}
              className="h-4 w-4 accent-[var(--subject-accent)]"
            />
            Перемешивать варианты
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-ink">
            <input
              type="checkbox"
              checked={hideHints}
              onChange={(e) => setHideHints(e.target.checked)}
              className="h-4 w-4 accent-[var(--subject-accent)]"
            />
            Без подсказок
          </label>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="grid gap-2.5 rounded-xl border border-line bg-surface p-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-1">
          <label htmlFor="flt-topic" className="text-xs font-semibold text-muted">
            Тема
          </label>
          <select
            id="flt-topic"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setActiveIdx(0);
            }}
            className="h-9 rounded-md border border-line bg-canvas px-2 text-sm text-ink"
          >
            <option value="all">Все темы ({allTasks.length})</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.tag}: {s.short}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="flt-status" className="text-xs font-semibold text-muted">
            Статус
          </label>
          <select
            id="flt-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as typeof status);
              setActiveIdx(0);
            }}
            className="h-9 rounded-md border border-line bg-canvas px-2 text-sm text-ink"
          >
            <option value="all">Любой</option>
            <option value="unsolved">Только нерешённые</option>
            <option value="wrong">Только ошибки</option>
            <option value="bookmarked">В закладках</option>
            <option value="noted">С заметкой</option>
            <option value="solved">Решённые верно</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="flt-diff" className="text-xs font-semibold text-muted">
            Сложность
          </label>
          <select
            id="flt-diff"
            value={diff}
            onChange={(e) => {
              setDiff(e.target.value as typeof diff);
              setActiveIdx(0);
            }}
            className="h-9 rounded-md border border-line bg-canvas px-2 text-sm text-ink"
          >
            <option value="all">Любая</option>
            <option value="base">База / Общий</option>
            <option value="mid">Повышенный</option>
            <option value="hard">Высокий (Ч. 2)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="flt-src" className="text-xs font-semibold text-muted">
            Источник
          </label>
          <select
            id="flt-src"
            value={source}
            onChange={(e) => {
              setSource(e.target.value as typeof source);
              setActiveIdx(0);
            }}
            className="h-9 rounded-md border border-line bg-canvas px-2 text-sm text-ink"
          >
            <option value="all">Все источники</option>
            <option value="pdf">Из официального PDF</option>
            <option value="video">Акценты с видео</option>
            <option value="bank">Расширенный банк</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-line bg-canvas px-3 text-xs font-semibold text-ink hover:bg-subtle"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Сбросить фильтры
          </button>
        </div>
      </div>

      {/* Trap-type quick pills for Russian */}
      {subject === 'russian' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-muted">Ловушки:</span>
          {[
            { id: 'all', label: 'Все' },
            { id: 'verno', label: 'Верно / неверно' },
            { id: 'synt-vs-punct', label: 'Построение / запятые' },
            { id: 'root-type', label: 'Корни (провер./черед.)' },
            { id: 'ortho-pair', label: 'Н/НН, НЕ/НИ, ПРИ/ПРЕ' },
            { id: 'forms', label: 'Род, падеж, формы' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTrapFilter(item.id as TrapFilter);
                setActiveIdx(0);
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                trapFilter === item.id
                  ? 'border-accent bg-accent text-white'
                  : 'border-line bg-surface text-ink hover:bg-subtle'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!currentTask ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center">
          <Filter className="mx-auto mb-2 h-8 w-8 text-muted" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">
            {onlyMistakes && status === 'wrong'
              ? 'Ошибок по этому предмету пока нет'
              : 'По выбранным фильтрам задач нет'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {onlyMistakes && status === 'wrong'
              ? 'Отлично! Перейди в общий тренажёр, генератор или запусти пробный экзамен.'
              : 'Попробуй сбросить фильтры или выбрать другую тему.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            Показать все задачи
          </button>
        </div>
      ) : (
        <>
          {/* Compact navigator strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-subtle disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Назад
            </button>
            <div className="tnum text-xs font-semibold text-muted">
              Задача <strong className="text-ink">{safeIdx + 1}</strong> из {filtered.length}
            </div>
            <button
              type="button"
              disabled={safeIdx >= filtered.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(filtered.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-subtle disabled:opacity-40"
            >
              Дальше
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <TaskCard
            task={currentTask}
            attempt={progress.attempts[currentTask.id]}
            bookmarked={progress.bookmarks.includes(currentTask.id)}
            note={progress.notes[currentTask.id] ?? ''}
            onNoteChange={(n) => onSetNote(currentTask.id, n)}
            onToggleBookmark={onToggleBookmark}
            onResult={(ok, ans) => onRecord(currentTask.id, currentTask.topicId, ok, ans)}
            shuffleOptions={shuffleOpts}
            hideHints={hideHints}
            enableHotkeys
          />

          {/* Quick jump matrix */}
          <div className="rounded-xl border border-line bg-surface p-3">
            <div className="mb-2 text-xs font-semibold text-muted">Быстрый переход по отфильтрованным задачам</div>
            <div className="flex flex-wrap gap-1.5">
              {filtered.map((t, i) => {
                const att = progress.attempts[t.id];
                const isCur = i === safeIdx;
                const hasNote = Boolean((progress.notes[t.id] ?? '').trim());
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    aria-current={isCur ? 'true' : undefined}
                    title={hasNote ? 'Есть личная заметка' : undefined}
                    className={`tnum relative h-8 min-w-[34px] rounded-md border px-2 text-xs font-semibold transition-colors ${
                      isCur
                        ? 'border-accent bg-accent text-white'
                        : att?.correct
                        ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                        : att && !att.correct
                        ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                        : 'border-line bg-canvas text-ink hover:bg-subtle'
                    }`}
                  >
                    {t.num}
                    {hasNote && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--warn)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
