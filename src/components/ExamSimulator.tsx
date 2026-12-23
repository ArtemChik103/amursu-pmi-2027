import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Pause, Play, Printer, RotateCcw, XCircle, Zap } from 'lucide-react';
import { convertMathPrimaryToTest, getMathTaskPoints, SUBJECTS } from '../config/examConfig';
import { buildExamVariant, TASKS_BY_SUBJECT } from '../data';
import { checkTaskAnswer, formatDuration } from '../utils/answerCheck';
import type { ExamRecord, ProgressState, SubjectId, TaskItem } from '../types';
import { TaskCard } from './TaskCard';
import { MathText } from './MathText';
import { SvgDiagram } from './SvgDiagram';

interface ExamSimulatorProps {
  subject: SubjectId;
  progress: ProgressState;
  autoStartMini?: boolean;
  onAutoMiniConsumed?: () => void;
  onFinishExam: (record: ExamRecord, taskResults: { task: TaskItem; correct: boolean; userAnswer: string }[]) => void;
  onUpdateExam?: (record: ExamRecord, taskResults: { task: TaskItem; correct: boolean; userAnswer: string }[]) => void;
}

type ExamPhase = 'intro' | 'running' | 'review';
type ExamKind = 'full' | 'mini';

function buildMiniVariant(subject: SubjectId, progress: ProgressState): TaskItem[] {
  const bank = TASKS_BY_SUBJECT[subject];
  const count = subject === 'math' ? 8 : subject === 'physics' ? 10 : 10;
  // Prioritize wrong attempts, then unsolved tasks in weakest topics
  const wrong = bank.filter((t) => progress.attempts[t.id] && !progress.attempts[t.id].correct);
  const unsolved = bank.filter((t) => !progress.attempts[t.id]);
  const topicAccuracy = new Map<string, number>();
  const topics = Array.from(new Set(bank.map((t) => t.topicId)));
  for (const tid of topics) {
    const list = bank.filter((t) => t.topicId === tid);
    const ok = list.filter((t) => progress.attempts[t.id]?.correct).length;
    topicAccuracy.set(tid, list.length ? ok / list.length : 0);
  }
  const sortWeak = (arr: TaskItem[]) =>
    [...arr].sort((a, b) => (topicAccuracy.get(a.topicId) ?? 0) - (topicAccuracy.get(b.topicId) ?? 0) + (Math.random() - 0.5) * 0.2);

  const picked: TaskItem[] = [];
  const used = new Set<string>();
  for (const item of [...sortWeak(wrong), ...sortWeak(unsolved), ...sortWeak(bank)]) {
    if (picked.length >= count) break;
    if (used.has(item.id)) continue;
    // Avoid extended Part II inside short 15-min math mini-test unless user has almost nothing else
    if (subject === 'math' && item.kind === 'extended' && bank.filter((x) => x.kind !== 'extended').length >= count) continue;
    used.add(item.id);
    picked.push(item);
  }
  return picked;
}

export function ExamSimulator({
  subject,
  progress,
  autoStartMini = false,
  onAutoMiniConsumed,
  onFinishExam,
  onUpdateExam,
}: ExamSimulatorProps) {
  const cfg = SUBJECTS[subject];
  const miniMin = subject === 'math' ? 15 : subject === 'physics' ? 12 : 10;
  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [examKind, setExamKind] = useState<ExamKind>('full');
  const [variant, setVariant] = useState<TaskItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selfPart2, setSelfPart2] = useState<Record<string, number>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(cfg.durationMin * 60);
  const [paused, setPaused] = useState(false);
  const [lastResult, setLastResult] = useState<ExamRecord | null>(null);
  const finishDialogRef = useRef<HTMLDialogElement>(null);
  const finishedRef = useRef(false);

  const totalSec = (examKind === 'full' ? cfg.durationMin : miniMin) * 60;

  useEffect(() => {
    setPhase('intro');
    setExamKind('full');
    setVariant([]);
    setAnswers({});
    setSelfPart2({});
    setActiveIdx(0);
    setTimeLeft(SUBJECTS[subject].durationMin * 60);
    setPaused(false);
    setLastResult(null);
    finishedRef.current = false;
  }, [subject]);

  const startExam = (kind: ExamKind = 'full') => {
    const tasks = kind === 'full' ? buildExamVariant(subject) : buildMiniVariant(subject, progress);
    setExamKind(kind);
    setVariant(tasks);
    setAnswers({});
    setSelfPart2({});
    setActiveIdx(0);
    setTimeLeft((kind === 'full' ? cfg.durationMin : miniMin) * 60);
    setPaused(false);
    finishedRef.current = false;
    setPhase('running');
  };

  useEffect(() => {
    if (autoStartMini) {
      startExam('mini');
      onAutoMiniConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartMini]);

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

  // ArrowLeft / ArrowRight navigation while running/reviewing
  useEffect(() => {
    if (phase === 'intro' || !variant.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(variant.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, variant.length]);

  const computeScore = (p2Scores: Record<string, number>) => {
    let correctCount = 0;
    const missed: string[] = [];
    const results: { task: TaskItem; correct: boolean; userAnswer: string }[] = [];

    if (subject === 'math' && examKind === 'full') {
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

    if (subject === 'russian' && examKind === 'full') {
      for (const t of variant) {
        const userAns = answers[t.id] ?? '';
        const ok = checkTaskAnswer(t, userAns);
        if (ok) correctCount++;
        else missed.push(t.id);
        results.push({ task: t, correct: ok, userAnswer: userAns });
      }
      return { score: correctCount * 5, correctCount, missed, results };
    }

    let raw = 0;
    let rawMax = 0;
    for (const t of variant) {
      const w = examKind === 'mini' ? 1 : t.diff === 'hard' ? 4 : t.diff === 'mid' ? 3 : 2;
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
      id: `${examKind}-${subject}-${Date.now()}`,
      subject,
      finishedAt: Date.now(),
      durationSec: Math.max(0, totalSec - timeLeft),
      score,
      maxScore: cfg.maxScore,
      passed: score >= cfg.minScore,
      correctCount,
      totalCount: variant.length,
      missedTaskIds: missed,
    };
    setLastResult(rec);
    setPhase('review');
    // Only pollute official examHistory chart with full exams; mini-exams still record task attempts!
    if (examKind === 'full') onFinishExam(rec, results);
    else onFinishExam({ ...rec, id: `mini-ignore-${Date.now()}` }, results);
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
      if (examKind === 'full') onUpdateExam?.(updated, results);
    }
  };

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
            {subject === 'math' && (
              <li>• При онлайн-сдаче на отметке <strong>осталось 35 мин</strong> (200-я минута) появится напоминание загрузить сканы № 13–19.</li>
            )}
          </ul>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => startExam('full')}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white hover:opacity-90"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Полный пробник ({cfg.durationMin} м)
          </button>
          <button
            type="button"
            onClick={() => startExam('mini')}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-accent-border bg-accent-soft px-5 py-3 text-sm font-bold text-accent hover:opacity-90"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            Мини-пробник ({miniMin} м)
          </button>
        </div>
      </div>
    );
  }

  const current = variant[activeIdx];
  const answeredCount = variant.filter((t) => (answers[t.id] ?? '').trim() !== '').length;
  const part2Tasks = variant.filter((t) => t.kind === 'extended');
  const mathScanAlert = subject === 'math' && examKind === 'full' && phase === 'running' && timeLeft <= 35 * 60;
  const timePct = totalSec > 0 ? Math.max(0, Math.min(100, (timeLeft / totalSec) * 100)) : 0;

  return (
    <div className="space-y-4">
      {/* Math online Part II upload reminder at 200th minute (<= 35 min left) */}
      {mathScanAlert && (
        <div
          role="alert"
          className="no-print flex items-start gap-2.5 rounded-xl border border-[var(--warn)] bg-[var(--warn-soft)] px-4 py-3 text-sm text-ink"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warn)]" aria-hidden="true" />
          <div>
            <strong>Осталось {formatDuration(timeLeft)} — время оформлять и загружать сканы Части 2 (№ 13–19)!</strong>{' '}
            На дистанционном экзамене АмГУ загрузка фото/сканов выполняется внутри общих 235 минут.
          </div>
        </div>
      )}

      {/* Top exam bar */}
      <div className="no-print rounded-xl border border-line bg-surface p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 id="main-heading" tabIndex={-1} className="text-base font-bold text-ink">
              {phase === 'review'
                ? `Итоги ${examKind === 'mini' ? 'мини-пробника' : 'пробника'}: ${cfg.shortName}`
                : `${examKind === 'mini' ? 'Мини-пробник' : 'Экзамен'}: ${cfg.shortName}`}
            </h1>
            <div className="tnum text-xs text-muted">
              Отвечено: {answeredCount} из {variant.length} · клавиши ←/→, 1–4
            </div>
          </div>

          {phase === 'running' && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`tnum inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold ${
                  timeLeft < 300 || mathScanAlert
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
              {subject === 'math' && examKind === 'full' && (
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
            <button
              type="button"
              onClick={() => startExam(examKind)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Новый вариант
            </button>
          )}
        </div>
        {phase === 'running' && (
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-subtle">
            <div
              className={`h-full transition-all ${mathScanAlert ? 'bg-[var(--warn)]' : 'bg-accent'}`}
              style={{ width: `${timePct}%` }}
            />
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
                  {examKind === 'mini' ? 'Результат мини-пробника:' : 'Итоговый балл:'} {lastResult.score} / {lastResult.maxScore}{' '}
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

          {subject === 'math' && examKind === 'full' && part2Tasks.length > 0 && (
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
            enableHotkeys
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

      {/* Printable Part II sheet */}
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

      {/* Finish confirmation dialog */}
      <dialog ref={finishDialogRef} aria-labelledby="finish-dlg-title">
        <div className="p-5">
          <h1 id="finish-dlg-title" className="text-lg font-bold text-ink">
            Завершить {examKind === 'mini' ? 'мини-пробник' : 'экзамен'}?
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
