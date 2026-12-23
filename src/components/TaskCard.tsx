import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Eye,
  Lightbulb,
  StickyNote,
  XCircle,
} from 'lucide-react';
import type { TaskAttempt, TaskItem } from '../types';
import { checkTaskAnswer } from '../utils/answerCheck';
import { getTopicTag } from '../data';
import { MathText } from './MathText';
import { SvgDiagram } from './SvgDiagram';

interface TaskCardProps {
  task: TaskItem;
  displayNum?: number;
  attempt?: TaskAttempt;
  bookmarked?: boolean;
  onToggleBookmark?: (taskId: string) => void;
  note?: string;
  onNoteChange?: (note: string) => void;
  onResult?: (correct: boolean, userAnswer: string) => void;
  /** Exam mode: hide hints/solutions, store selection without immediate grading */
  examMode?: boolean;
  examValue?: string;
  onExamChange?: (val: string) => void;
  /** Show graded review state after exam finishes */
  reviewMode?: boolean;
  shuffleOptions?: boolean;
  hideHints?: boolean;
  enableHotkeys?: boolean;
}

export function TaskCard({
  task,
  displayNum,
  attempt,
  bookmarked = false,
  onToggleBookmark,
  note = '',
  onNoteChange,
  onResult,
  examMode = false,
  examValue = '',
  onExamChange,
  reviewMode = false,
  shuffleOptions = false,
  hideHints = false,
  enableHotkeys = false,
}: TaskCardProps) {
  const [inputVal, setInputVal] = useState(examMode ? examValue : '');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showTrap, setShowTrap] = useState(false);
  const [showSol, setShowSol] = useState(reviewMode);
  const [showNote, setShowNote] = useState(false);
  const [optionOrder, setOptionOrder] = useState<number[]>([]);

  useEffect(() => {
    setInputVal(examMode ? examValue : '');
    setChecked(null);
    setShowHint(false);
    setShowTrap(false);
    setShowSol(reviewMode);
    if (task.options) {
      const idxs = task.options.map((_, i) => i);
      if (shuffleOptions && !examMode && !reviewMode) {
        for (let i = idxs.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
        }
      }
      setOptionOrder(idxs);
    } else {
      setOptionOrder([]);
    }
  }, [task.id, examMode, reviewMode, shuffleOptions, examValue, task.options]);

  const currentVal = examMode ? examValue : inputVal;

  const setVal = (val: string) => {
    if (examMode) onExamChange?.(val);
    else setInputVal(val);
  };

  const handleCheck = () => {
    if (!currentVal.trim()) return;
    const ok = checkTaskAnswer(task, currentVal);
    setChecked(ok);
    onResult?.(ok, currentVal);
  };

  // Optional keyboard shortcuts: 1-4 select MCQ, H hint, S solution, Enter check
  useEffect(() => {
    if (!enableHotkeys || reviewMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;

      if (['1', '2', '3', '4'].includes(e.key) && task.options && task.options.length >= Number(e.key)) {
        const order = optionOrder.length ? optionOrder : task.options.map((_, i) => i);
        const origIdx = order[Number(e.key) - 1];
        if (origIdx !== undefined) {
          e.preventDefault();
          const val = String(origIdx + 1);
          if (examMode) onExamChange?.(val);
          else setInputVal(val);
        }
        return;
      }
      if (!examMode) {
        if ((e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') && !hideHints && task.hint) {
          e.preventDefault();
          setShowHint((v) => !v);
        } else if ((e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы')) {
          e.preventDefault();
          setShowSol((v) => !v);
        } else if (e.key === 'Enter' && task.kind !== 'extended' && currentVal.trim()) {
          e.preventDefault();
          const ok = checkTaskAnswer(task, currentVal);
          setChecked(ok);
          onResult?.(ok, currentVal);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enableHotkeys, reviewMode, examMode, hideHints, task, optionOrder, currentVal, onExamChange, onResult]);

  const handleSelfGrade = (ok: boolean) => {
    setChecked(ok);
    setShowSol(true);
    onResult?.(ok, ok ? 'self-ok' : 'self-miss');
  };

  const srcBadge =
    task.source === 'pdf' && !task.kindLabel?.startsWith('PDF')
      ? 'PDF'
      : task.source === 'video'
      ? 'Видео'
      : null;

  const reviewCorrect =
    reviewMode && task.kind !== 'extended' ? checkTaskAnswer(task, examValue) : null;

  return (
    <article
      className={`rounded-xl border bg-surface p-4 sm:p-5 ${
        checked === true || reviewCorrect === true
          ? 'border-[var(--ok)]'
          : checked === false || reviewCorrect === false
          ? 'border-[var(--bad)]'
          : 'border-line'
      }`}
    >
      {/* Card header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="tnum rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-white">
            № {displayNum ?? (task.num > 0 ? task.num : '∞')}
          </span>
          <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-semibold text-ink">
            {getTopicTag(task.subject, task.topicId)}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
              task.diff === 'hard'
                ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                : task.diff === 'mid'
                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                : 'bg-accent-soft text-accent'
            }`}
          >
            {task.diffLabel}
          </span>
          {srcBadge && (
            <span className="rounded-md border border-line px-1.5 py-0.5 text-xs font-medium text-muted">
              {srcBadge}
            </span>
          )}
          {task.kindLabel && (
            <span className="rounded-md border border-line px-1.5 py-0.5 text-xs text-muted">
              {task.kindLabel}
            </span>
          )}
          {attempt && !examMode && !reviewMode && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                attempt.correct
                  ? 'bg-[var(--ok-soft)] text-[var(--ok)]'
                  : 'bg-[var(--bad-soft)] text-[var(--bad)]'
              }`}
            >
              {attempt.correct ? 'Решено' : 'Была ошибка'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {onNoteChange && !examMode && (
            <button
              type="button"
              onClick={() => setShowNote((v) => !v)}
              aria-expanded={showNote}
              aria-label="Личная заметка к задаче"
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-semibold transition-colors ${
                note.trim() || showNote
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line text-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Заметка</span>
            </button>
          )}
          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(task.id)}
              aria-pressed={bookmarked}
              aria-label={bookmarked ? 'Убрать из закладок' : 'Добавить в закладки'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                bookmarked
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line text-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Problem statement */}
      <div className="max-w-[78ch] text-[0.95rem] leading-relaxed text-ink">
        <MathText text={task.text} as="div" />
      </div>

      {task.svgCond && <SvgDiagram svg={task.svgCond} caption={task.svgCondCap} />}

      {/* Answer controls */}
      {task.options && task.options.length > 0 && (
        <fieldset className="mt-3.5" disabled={reviewMode}>
          <legend className="sr-only">Выберите один вариант ответа</legend>
          <div className="grid gap-1.5">
            {(optionOrder.length ? optionOrder : task.options.map((_, i) => i)).map((origIdx, pos) => {
              const optVal = String(origIdx + 1);
              const isPicked = currentVal === optVal;
              const isCorrectOpt = optVal === task.answer;
              const showRight = (checked !== null || reviewMode) && isCorrectOpt;
              const showWrong = (checked === false || reviewCorrect === false) && isPicked && !isCorrectOpt;
              const optId = `${task.id}-opt-${origIdx}-${examMode ? 'ex' : 'pr'}`;

              return (
                <label
                  key={optId}
                  htmlFor={optId}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm leading-snug transition-colors ${
                    showRight
                      ? 'border-[var(--ok)] bg-[var(--ok-soft)]'
                      : showWrong
                      ? 'border-[var(--bad)] bg-[var(--bad-soft)]'
                      : isPicked
                      ? 'border-accent bg-accent-soft'
                      : 'border-line bg-surface hover:bg-subtle'
                  }`}
                >
                  <input
                    id={optId}
                    type="radio"
                    name={`mcq-${task.id}-${examMode ? 'ex' : 'pr'}`}
                    value={optVal}
                    checked={isPicked}
                    onChange={() => setVal(optVal)}
                    className="mt-0.5 h-4 w-4 accent-[var(--subject-accent)]"
                  />
                  <span className="tnum font-semibold text-muted">{pos + 1})</span>
                  <MathText text={task.options![origIdx]} className="flex-1 text-ink" />
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {(task.kind === 'input' || task.kind === 'match') && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <label htmlFor={`ans-${task.id}`} className="text-xs font-semibold text-muted">
            {task.kind === 'match' ? 'Последовательность цифр:' : 'Ответ:'}
          </label>
          <input
            id={`ans-${task.id}`}
            type="text"
            inputMode={task.kind === 'match' ? 'numeric' : 'decimal'}
            value={currentVal}
            disabled={reviewMode}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (!examMode && e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault();
                handleCheck();
              }
            }}
            placeholder={task.kind === 'match' ? 'например: 213' : 'число или дробь'}
            className="tnum h-10 w-52 rounded-lg border border-line bg-canvas px-3 text-sm font-semibold text-ink focus:border-accent"
          />
          {task.unitHint && <span className="text-xs font-medium text-muted">({task.unitHint}, вводить не нужно)</span>}
        </div>
      )}

      {task.kind === 'extended' && (
        <div className="mt-3.5 rounded-lg border border-dashed border-line bg-subtle p-3 text-xs text-muted">
          Задача с развёрнутым решением (пишется на бумаге синей/чёрной ручкой). Реши сам, затем открой разбор и оцени себя.
          {examMode && (
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor={`ext-note-${task.id}`} className="font-semibold text-ink">
                Краткая пометка / ответ (опционально):
              </label>
              <input
                id={`ext-note-${task.id}`}
                type="text"
                value={currentVal}
                onChange={(e) => setVal(e.target.value)}
                placeholder="например: готово на листе"
                className="h-8 flex-1 rounded-md border border-line bg-surface px-2 text-xs text-ink"
              />
            </div>
          )}
        </div>
      )}

      {/* Action buttons (practice / generator / mistakes modes) */}
      {!examMode && !reviewMode && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {task.kind !== 'extended' ? (
            <button
              type="button"
              onClick={handleCheck}
              disabled={!currentVal.trim()}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Проверить ответ
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSelfGrade(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Решил верно
              </button>
              <button
                type="button"
                onClick={() => handleSelfGrade(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bad)] bg-[var(--bad-soft)] px-3 py-2 text-xs font-semibold text-[var(--bad)]"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Нужно повторить
              </button>
            </>
          )}

          {!hideHints && task.hint && (
            <button
              type="button"
              aria-expanded={showHint}
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle"
            >
              <Lightbulb className="h-3.5 w-3.5 text-[var(--subject-accent)]" aria-hidden="true" />
              Подсказка
            </button>
          )}
          {!hideHints && task.trap && (
            <button
              type="button"
              aria-expanded={showTrap}
              onClick={() => setShowTrap((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-[var(--warn)]" aria-hidden="true" />
              Ловушка
            </button>
          )}
          <button
            type="button"
            aria-expanded={showSol}
            onClick={() => setShowSol((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {showSol ? 'Скрыть разбор' : 'Показать разбор'}
          </button>
        </div>
      )}

      {/* Feedback live region */}
      {(checked !== null || reviewCorrect !== null) && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${
            checked === true || reviewCorrect === true
              ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
              : 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
          }`}
        >
          {checked === true || reviewCorrect === true ? (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Верно! Ответ засчитан.</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Неверно{examValue && reviewMode ? ` (ваш ответ: «${examValue}»)` : ''}. Правильный ответ:{' '}
                <MathText text={task.answerDisplay} />
              </span>
            </>
          )}
        </div>
      )}

      {/* Personal note panel */}
      {onNoteChange && !examMode && showNote && (
        <div className="mt-3 rounded-lg border border-line bg-canvas p-3">
          <label htmlFor={`note-${task.id}`} className="mb-1 block text-xs font-semibold text-muted">
            Личная заметка (сохраняется автоматически в этом браузере)
          </label>
          <textarea
            id={`note-${task.id}`}
            rows={2}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Например: забыл перевести см в м; повторить формулу двойного угла..."
            className="w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-accent"
          />
        </div>
      )}

      {/* Progressive reveals */}
      {!examMode && showHint && task.hint && (
        <div className="mt-3 rounded-lg border-l-4 border-[var(--subject-accent)] bg-accent-soft px-3 py-2 text-sm text-ink">
          <strong>Подсказка: </strong>
          <MathText text={task.hint} />
        </div>
      )}
      {!examMode && showTrap && task.trap && (
        <div className="mt-2 rounded-lg border-l-4 border-[var(--warn)] bg-[var(--warn-soft)] px-3 py-2 text-sm text-ink">
          <strong>Ловушка: </strong>
          <MathText text={task.trap} />
        </div>
      )}
      {!examMode && showSol && (
        <div className="mt-3 rounded-lg border border-line bg-subtle p-3.5 text-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-bold text-ink">Разбор решения</span>
            <span className="rounded bg-[var(--ok-soft)] px-2 py-0.5 text-xs font-bold text-[var(--ok)]">
              Ответ: <MathText text={task.answerDisplay} />
            </span>
          </div>
          <ol className="list-decimal space-y-1 pl-5 text-ink">
            {task.solSteps.map((step, i) => (
              <li key={i} className="leading-relaxed">
                <MathText text={step} />
              </li>
            ))}
          </ol>
          {task.svgSol && <SvgDiagram svg={task.svgSol} caption={task.svgSolCap} />}
          {task.check && (
            <p className="mt-2 border-t border-dashed border-line pt-2 text-xs text-muted">
              <strong>Проверка: </strong>
              <MathText text={task.check} />
            </p>
          )}
        </div>
      )}
    </article>
  );
}
