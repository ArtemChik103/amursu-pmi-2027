import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Pause, Play, Printer, RotateCcw, XCircle } from 'lucide-react';
import { convertMathPrimaryToTest, getMathTaskPoints, SUBJECTS } from '../config/examConfig';
import { buildExamVariant } from '../data';
import { checkTaskAnswer, formatDuration } from '../utils/answerCheck';
import type { ExamRecord, SubjectId, TaskItem } from '../types';
import { TaskCard } from './TaskCard';
import { MathText } from './MathText';
import { SvgDiagram } from './SvgDiagram';

interface ExamSimulatorProps {
  subject: SubjectId;
  onFinishExam: (record: ExamRecord, taskResults: { task: TaskItem; correct: boolean; userAnswer: string }[]) => void;
  onUpdateExam?: (record: ExamRecord, taskResults: { task: TaskItem; correct: boolean; userAnswer: string }[]) => void;
}

type ExamPhase = 'intro' | 'running' | 'review';

export function ExamSimulator({ subject, onFinishExam, onUpdateExam }: ExamSimulatorProps) {
  const cfg = SUBJECTS[subject];
  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [variant, setVariant] = useState<TaskItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selfPart2, setSelfPart2] = useState<Record<string, number>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(cfg.durationMin * 60);
  const [paused, setPaused] = useState(false);
  const [lastResult, setLastResult] = useState<ExamRecord | null>(null);
  const finishDialogRef = useRef<HTMLDialogElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    setPhase('intro');
    setVariant([]);
    setAnswers({});
    setSelfPart2({});
    setActiveIdx(0);
    setTimeLeft(SUBJECTS[subject].durationMin * 60);
    setPaused(false);
    setLastResult(null);
    finishedRef.current = false;
  }, [subject]);

  useEffect(() => {
    if (phase !== 'running' || paused) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, paused]);

  const startExam = () => {
    const tasks = buildExamVariant(subject);
    setVariant(tasks);
    setAnswers({});
    setSelfPart2({});
    setActiveIdx(0);
    setTimeLeft(cfg.durationMin * 60);
    setPaused(false);
    finishedRef.current = false;
    setPhase('running');
  };

  const computeScore = (p2Scores: Record<string, number>) => {
    let correctCount = 0;
    const missed: string[] = [];
    const results: { task: TaskItem; correct: boolean; userAnswer: string }[] = [];

    if (subject === 'math') {
      let primary = 0;
      for (const t of variant) {
        const userAns = answers[t.id] ?? '';
        if (t.kind === 'extended') {
          const pts = p2Scores[t.id] ?? 0;
          primary += pts;
          const ok = pts > 0;
          if (ok) correctCount++;
          else missed.push(t.id);
          results.push({ task: t, correct: ok, userAnswer: userAns || `self:${pts}` });
        } else {
          const ok = checkTaskAnswer(t, userAns);
          if (ok) {
            primary += 1;
            correctCount++;
          } else {
            missed.push(t.id);
          }
          results.push({ task: t, correct: ok, userAnswer: userAns });
        }
      }
      const score = convertMathPrimaryToTest(primary);
      return { score, correctCount, missed, results };
    }

    if (subject === 'russian') {
      for (const t of variant) {
        const userAns = answers[t.id] ?? '';
        const ok = checkTaskAnswer(t, userAns);
        if (ok) correctCount++;
        else missed.push(t.id);
        results.push({ task: t, correct: ok, userAnswer: userAns });
      }
      return { score: correctCount * 5, correctCount, missed, results };
    }

    // Physics: scale 32 tasks -> 100 pts (approximate equal weight per difficulty)
    let raw = 0;
    let rawMax = 0;
    for (const t of variant) {
      const w = t.diff === 'hard' ? 4 : t.diff === 'mid' ? 3 : 2;
      rawMax += w;
      const userAns = answers[t.id] ?? '';
      const ok = checkTaskAnswer(t, userAns);
      if (ok) {
        raw += w;
        correctCount++;
      } else {
        missed.push(t.id);
      }
      results.push({ task: t, correct: ok, userAnswer: userAns });
    }
    const score = rawMax > 0 ? Math.round((raw / rawMax) * 100) : 0;
    return { score, correctCount, missed, results };
  };

  const finishExamNow = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    finishDialogRef.current?.close();
    const { score, correctCount, missed, results } = computeScore(selfPart2);
    const rec: ExamRecord = {
      id: `exam-${subject}-${Date.now()}`,
      subject,
      finishedAt: Date.now(),
      durationSec: cfg.durationMin * 60 - timeLeft,
      score,
      maxScore: cfg.maxScore,
      passed: score >= cfg.minScore,
      correctCount,
      totalCount: variant.length,
      missedTaskIds: missed,
    };
    setLastResult(rec);
    setPhase('review');
    onFinishExam(rec, results);
  };

  const updatePart2Score = (taskId: string, pts: number) => {
    const next = { ...selfPart2, [taskId]: pts };
    setSelfPart2(next);
    if (lastResult) {
      const { score, correctCount, missed, results } = computeScore(next);
      const updated: ExamRecord = {
        ...lastResult,
        score,
        correctCount,
        passed: score >= cfg.minScore,
        missedTaskIds: missed,
      };
      setLastResult(updated);
      onUpdateExam?.(updated, results);
    }
  };

  // Trigger auto-finish when timer reaches 0
  useEffect(() => {
    if (phase === 'running' && timeLeft === 0) {
      finishExamNow();
    }
  });

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-line bg-surface p-6">
        <div className="mb-2 text-xs font-semibold text-accent">Приоритет {cfg.priority} · Симулятор экзамена</div>
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-bold text-ink">
          {cfg.name}
        </h1>
        <p className="mt-1 text-sm text-muted">{cfg.formatSummary}</p>

        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-lg border border-line bg-canvas p-3">
            <div className="tnum text-xl font-bold text-ink">{cfg.totalQuestions}</div>
            <div className="text-xs text-muted">заданий</div>
          </div>
          <div className="rounded-lg border border-line bg-canvas p-3">
            <div className="tnum text-xl font-bold text-ink">{cfg.durationMin}</div>
            <div className="text-xs text-muted">минут</div>
          </div>
          <div className="rounded-lg border border-line bg-canvas p-3">
            <div className="tnum text-xl font-bold text-ink">{cfg.minScore}</div>
            <div className="text-xs text-muted">мин. порог</div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-line bg-subtle p-3.5 text-xs leading-relaxed text-ink">
          <div className="mb-1.5 font-bold">Условия на экзамене:</div>
          <ul className="space-y-1 text-muted">
            <li>• Калькулятор: <strong className="text-ink">{cfg.calculatorAllowed}</strong></li>
            <li>• Справочные формулы: <strong className="text-ink">{cfg.formulasProvided}</strong></li>
            <li>• Черновик: <strong className="text-ink">{cfg.draftRule}</strong></li>
          </ul>
        </div>

        <button
          type="button"
          onClick={startExam}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white hover:opacity-90"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          Собрать случайный вариант и запустить таймер
        </button>
      </div>
    );
  }

  const current = variant[activeIdx];
  const answeredCount = variant.filter((t) => (answers[t.id] ?? '').trim() !== '').length;
  const part2Tasks = variant.filter((t) => t.kind === 'extended');

  return (
    <div className="space-y-4">
      {/* Top sticky-style exam bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-base font-bold text-ink">
            {phase === 'review' ? `Итоги пробника: ${cfg.shortName}` : `Экзамен: ${cfg.shortName}`}
          </h1>
          <div className="tnum text-xs text-muted">
            Отвечено: {answeredCount} из {variant.length}
          </div>
        </div>

        {phase === 'running' && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`tnum inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold ${
                timeLeft < 300
                  ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                  : 'border-line bg-canvas text-ink'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {formatDuration(timeLeft)}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-subtle"
            >
              {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
              {paused ? 'Продолжить' : 'Пауза'}
            </button>
            {subject === 'math' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-subtle"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Печать Ч. 2
              </button>
            )}
            <button
              type="button"
              onClick={() => finishDialogRef.current?.showModal()}
              className="h-9 rounded-lg bg-accent px-4 text-xs font-bold text-white hover:opacity-90"
            >
              Завершить и проверить
            </button>
          </div>
        )}

        {phase === 'review' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Новый вариант
            </button>
          </div>
        )}
      </div>

      {/* Review summary banner */}
      {phase === 'review' && lastResult && (
        <div
          className={`no-print rounded-xl border p-4 ${
            lastResult.passed
              ? 'border-[var(--ok)] bg-[var(--ok-soft)]'
              : 'border-[var(--bad)] bg-[var(--bad-soft)]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {lastResult.passed ? (
                <CheckCircle2 className="h-6 w-6 text-[var(--ok)]" aria-hidden="true" />
              ) : (
                <XCircle className="h-6 w-6 text-[var(--bad)]" aria-hidden="true" />
              )}
              <div>
                <div className="tnum text-lg font-bold text-ink">
                  Итоговый балл: {lastResult.score} / {lastResult.maxScore}{' '}
                  <span className="text-sm font-medium text-muted">
                    ({lastResult.passed ? 'порог пройден' : `ниже порога ${cfg.minScore}`})
                  </span>
                </div>
                <div className="tnum text-xs text-muted">
                  Верно: {lastResult.correctCount} из {lastResult.totalCount} · Затрачено: {formatDuration(lastResult.durationSec)}
                </div>
              </div>
            </div>
          </div>

          {subject === 'math' && part2Tasks.length > 0 && (
            <div className="mt-3 rounded-lg border border-line bg-surface p-3 text-xs">
              <div className="mb-2 font-bold text-ink">
                Самопроверка Части 2 (№ 13–19) — выстави баллы по разбору ниже, итоговый балл пересчитается автоматически:
              </div>
              <div className="flex flex-wrap gap-2">
                {part2Tasks.map((t) => {
                  const idx = variant.indexOf(t) + 1;
                  const maxPts = getMathTaskPoints(true, t.topicId);
                  const curPts = selfPart2[t.id] ?? 0;
                  return (
                    <div key={t.id} className="flex items-center gap-1 rounded border border-line bg-canvas px-2 py-1">
                      <span className="tnum font-semibold text-ink">№ {idx}:</span>
                      {Array.from({ length: maxPts + 1 }, (_, p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => updatePart2Score(t.id, p)}
                          className={`tnum h-6 w-6 rounded text-xs font-bold ${
                            curPts === p ? 'bg-accent text-white' : 'bg-surface text-muted hover:bg-subtle'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Question grid navigator */}
      <div className="no-print flex flex-wrap gap-1.5 rounded-xl border border-line bg-surface p-3">
        {variant.map((t, i) => {
          const isCur = i === activeIdx;
          const hasAns = (answers[t.id] ?? '').trim() !== '';
          const ok = phase === 'review' && t.kind !== 'extended' ? checkTaskAnswer(t, answers[t.id] ?? '') : null;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-current={isCur ? 'true' : undefined}
              className={`tnum h-8 min-w-[34px] rounded-md border px-2 text-xs font-bold transition-colors ${
                isCur
                  ? 'border-accent bg-accent text-white'
                  : ok === true
                  ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                  : ok === false
                  ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                  : hasAns
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-line bg-canvas text-ink hover:bg-subtle'
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Active question */}
      {current && (
        <div className="no-print">
          <TaskCard
            task={current}
            displayNum={activeIdx + 1}
            examMode={phase === 'running'}
            reviewMode={phase === 'review'}
            examValue={answers[current.id] ?? ''}
            onExamChange={(val) => setAnswers((prev) => ({ ...prev, [current.id]: val }))}
          />
          <div className="mt-3 flex justify-between">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink disabled:opacity-40"
            >
              Предыдущее
            </button>
            <button
              type="button"
              disabled={activeIdx >= variant.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(variant.length - 1, i + 1))}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink disabled:opacity-40"
            >
              Следующее
            </button>
          </div>
        </div>
      )}

      {/* Printable Part II sheet for Math (visible ONLY when printing!) */}
      <div className="print-only">
        <h1 style={{ fontSize: '15pt', marginBottom: '4pt' }}>
          АмГУ 01.03.02 ПМИ — {cfg.name} (Часть 2 для решения на бумаге)
        </h1>
        <p style={{ fontSize: '9pt', marginBottom: '12pt', color: '#475569' }}>
          Пиши чёрной или синей ручкой, не пропускай шаги решения. Время на весь экзамен — {cfg.durationMin} минут.
        </p>
        {(subject === 'math' ? part2Tasks : variant).map((t, idx) => (
          <div key={t.id} className="print-card">
            <div style={{ fontWeight: 700, marginBottom: '4pt' }}>
              № {subject === 'math' ? 13 + idx : idx + 1}
            </div>
            <MathText text={t.text} as="div" />
            {t.svgCond && <SvgDiagram svg={t.svgCond} caption={t.svgCondCap} />}
            <div style={{ height: '140px', borderTop: '1px dashed #cbd5e1', marginTop: '10pt' }} />
          </div>
        ))}
      </div>

      {/* Finish confirmation native dialog */}
      <dialog ref={finishDialogRef} aria-labelledby="finish-dlg-title">
        <div className="p-5">
          <h1 id="finish-dlg-title" className="text-lg font-bold text-ink">
            Завершить экзамен?
          </h1>
          <p className="mt-2 text-sm text-muted">
            Вы дали ответ на <strong className="tnum text-ink">{answeredCount}</strong> из{' '}
            <strong className="tnum text-ink">{variant.length}</strong> заданий. Осталось времени:{' '}
            <strong className="tnum text-ink">{formatDuration(timeLeft)}</strong>.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <form method="dialog">
              <button
                type="submit"
                autoFocus
                className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
              >
                Вернуться к тесту
              </button>
            </form>
            <button
              type="button"
              onClick={finishExamNow}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Завершить и проверить
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
