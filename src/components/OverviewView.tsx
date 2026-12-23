import { AlertCircle, ArrowRight, BookOpen, CalendarClock, Clock, Flame, Play, Shuffle, Target, Trophy, Zap } from 'lucide-react';
import { EXAM_META, SUBJECT_ORDER, SUBJECTS } from '../config/examConfig';
import { SECTIONS_BY_SUBJECT, TASKS_BY_SUBJECT } from '../data';
import { getStreakDays } from '../utils/storage';
import type { AppMode, ProgressState, SubjectId } from '../types';
import { ScoreChart } from './ScoreChart';

interface OverviewViewProps {
  subject: SubjectId;
  progress: ProgressState;
  onSelectSubject: (s: SubjectId) => void;
  onNavigate: (mode: AppMode, topicFilter?: string) => void;
  onStartMiniExam: (s: SubjectId) => void;
}

export function OverviewView({ subject, progress, onSelectSubject, onNavigate, onStartMiniExam }: OverviewViewProps) {
  const bestBySubject = (s: SubjectId) => {
    const runs = progress.examHistory.filter((r) => r.subject === s);
    return runs.length ? Math.max(...runs.map((r) => r.score)) : 0;
  };

  const sumBest = bestBySubject('math') + bestBySubject('physics') + bestBySubject('russian');
  const mistakesCount = Object.values(progress.attempts).filter((a) => !a.correct).length;
  const dueReviewCount = Object.values(progress.attempts).filter((a) => !a.correct || a.nextReviewAt <= Date.now()).length;
  const streak = getStreakDays(progress);

  const currentTasks = TASKS_BY_SUBJECT[subject];
  const currentSolved = currentTasks.filter((t) => progress.attempts[t.id]?.correct).length;
  const currentSections = SECTIONS_BY_SUBJECT[subject];

  const topicStats = currentSections.map((sec) => {
    const list = currentTasks.filter((t) => t.topicId === sec.id);
    const ok = list.filter((t) => progress.attempts[t.id]?.correct).length;
    const wrong = list.filter((t) => progress.attempts[t.id] && !progress.attempts[t.id].correct).length;
    const pct = list.length ? Math.round((ok / list.length) * 100) : 0;
    return { sec, total: list.length, ok, wrong, pct };
  });

  const cfg = SUBJECTS[subject];

  return (
    <div className="space-y-6">
      {/* Top compact heading */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-2xl font-bold tracking-tight text-ink">
            Подготовка к ПМИ {EXAM_META.campaignYear} ({EXAM_META.programCode})
          </h1>
          <p className="mt-1 text-sm text-muted">
            База СПО {EXAM_META.spoCode} → бакалавриат, очная форма. Бюджет 2026: {EXAM_META.seatsBudgetGeneral} общ. +{' '}
            {EXAM_META.seatsSpecialQuota} ОК + {EXAM_META.seatsSeparateQuota} ОТК ({EXAM_META.seatsBudgetTotal} мест).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('today')}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-left hover:bg-subtle"
          >
            <Flame className={`h-5 w-5 ${streak > 0 ? 'text-[var(--warn)]' : 'text-muted'}`} aria-hidden="true" />
            <div>
              <div className="tnum text-sm font-bold text-ink">{streak} дн.</div>
              <div className="text-xs text-muted">Серия</div>
            </div>
          </button>
          <div className="flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3.5 py-2">
            <Target className="h-5 w-5 text-accent" aria-hidden="true" />
            <div>
              <div className="tnum text-sm font-bold text-ink">
                {sumBest} / {progress.targetTotalScore} б.
              </div>
              <div className="text-xs text-muted">Лучшая сумма пробников</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 subject selector summary cards in official priority order */}
      <div className="grid gap-3 md:grid-cols-3">
        {SUBJECT_ORDER.map((sid) => {
          const sCfg = SUBJECTS[sid];
          const bank = TASKS_BY_SUBJECT[sid];
          const solved = bank.filter((t) => progress.attempts[t.id]?.correct).length;
          const wrong = bank.filter((t) => progress.attempts[t.id] && !progress.attempts[t.id].correct).length;
          const pct = bank.length ? Math.round((solved / bank.length) * 100) : 0;
          const isActive = sid === subject;
          const best = bestBySubject(sid);

          return (
            <button
              key={sid}
              type="button"
              data-subject={sid}
              onClick={() => onSelectSubject(sid)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                isActive
                  ? 'border-[var(--subject-accent)] bg-[var(--subject-soft)]'
                  : 'border-line bg-surface hover:bg-subtle'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted">Приоритет {sCfg.priority}</span>
                <span className="tnum rounded-md border border-line bg-surface px-2 py-0.5 text-xs font-semibold text-ink">
                  порог {sCfg.minScore}
                </span>
              </div>
              <div className="text-base font-bold text-ink">{sCfg.shortName}</div>
              <div className="mt-0.5 text-xs text-muted">
                {sCfg.totalQuestions} зад. · {sCfg.durationMin} мин · лучший пробник: {best || '—'}
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface ring-1 ring-line">
                <div
                  className="h-full rounded-full bg-[var(--subject-accent)] transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="tnum mt-1.5 flex items-center justify-between text-xs text-muted">
                <span>
                  Решено {solved} из {bank.length} ({pct}%)
                </span>
                {wrong > 0 && <span className="font-semibold text-[var(--bad)]">Ошибок: {wrong}</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main 2-column workspace */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {/* Topic breakdown */}
          <section className="min-w-0 rounded-xl border border-line bg-surface p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink">Темы: {cfg.shortName}</h2>
                <p className="text-xs text-muted">
                  {currentSolved} из {currentTasks.length} решено верно · нажми на тему, чтобы открыть её в тренажёре
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Все задачи ({currentTasks.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {topicStats.map(({ sec, total, ok, wrong, pct }) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onNavigate('practice', sec.id)}
                  className="flex w-full items-center gap-3 rounded-lg border border-line bg-canvas px-3 py-2.5 text-left transition-colors hover:border-accent hover:bg-accent-soft"
                >
                  <span className="w-10 shrink-0 rounded bg-surface px-1.5 py-0.5 text-center text-xs font-bold text-accent ring-1 ring-accent-border">
                    {sec.tag}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-ink">{sec.short}</span>
                      <span className="tnum shrink-0 text-xs font-semibold text-muted">
                        {ok}/{total}
                        {wrong > 0 ? <span className="ml-1.5 text-[var(--bad)]">({wrong} ош.)</span> : null}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          {/* Exam progress chart */}
          <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-ink">
              <Trophy className="h-4 w-4 text-accent" aria-hidden="true" />
              Динамика баллов по пробникам
            </h2>
            <ScoreChart history={progress.examHistory} targetTotalScore={progress.targetTotalScore} />
          </section>
        </div>

        {/* Action sidebar */}
        <aside className="min-w-0 space-y-4">
          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="mb-3 text-base font-bold text-ink">Быстрый старт</h2>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onNavigate('exam')}
                className="flex w-full items-center justify-between gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                <span className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap">
                  <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Пробник: {cfg.shortName}
                </span>
                <span className="tnum shrink-0 whitespace-nowrap text-xs opacity-90">{cfg.durationMin} мин</span>
              </button>
              <button
                type="button"
                onClick={() => onStartMiniExam(subject)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-accent-border bg-accent-soft px-4 py-2 text-sm font-semibold text-accent hover:opacity-90"
              >
                <span className="inline-flex items-center gap-2">
                  <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Мини-пробник (слабые)
                </span>
                <span className="tnum whitespace-nowrap text-xs">{subject === 'math' ? '15 м' : subject === 'physics' ? '12 м' : '10 м'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('today')}
                className="flex w-full items-center justify-between rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-accent" aria-hidden="true" />
                  План на сегодня
                </span>
                <span className="tnum rounded bg-subtle px-2 py-0.5 text-xs font-bold text-ink">
                  {dueReviewCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mistakes')}
                className="flex w-full items-center justify-between rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
              >
                <span className="inline-flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-[var(--bad)]" aria-hidden="true" />
                  Работа над ошибками
                </span>
                <span className="tnum rounded bg-[var(--bad-soft)] px-2 py-0.5 text-xs font-bold text-[var(--bad)]">
                  {mistakesCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('generator')}
                className="flex w-full items-center justify-between rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
              >
                <span className="inline-flex items-center gap-2">
                  <Shuffle className="h-4 w-4 text-accent" aria-hidden="true" />
                  Бесконечный генератор
                </span>
                <span className="text-xs text-muted">∞</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="flex w-full items-center justify-between rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
                  Карточки наизусть
                </span>
                <span className="text-xs text-muted">5 мин</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-ink">
              <Clock className="h-4 w-4 text-muted" aria-hidden="true" />
              Нюансы экзамена ({cfg.shortName})
            </h2>
            <ul className="space-y-1.5 text-xs leading-relaxed text-muted">
              {cfg.keyRules.map((rule, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-bold text-accent">•</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            {cfg.minScoreNote && (
              <p className="mt-2 rounded bg-[var(--warn-soft)] px-2.5 py-1.5 text-xs text-[var(--warn)]">
                {cfg.minScoreNote}
              </p>
            )}
          </div>

          {progress.examHistory.length > 0 && (
            <div className="rounded-xl border border-line bg-surface p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-ink">
                <Trophy className="h-4 w-4 text-accent" aria-hidden="true" />
                Последние пробники
              </h2>
              <ul className="space-y-1.5 text-xs">
                {progress.examHistory.slice(0, 5).map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded bg-subtle px-2.5 py-1.5">
                    <span className="font-semibold text-ink">{SUBJECTS[r.subject].shortName}</span>
                    <span className="tnum text-muted">
                      {new Date(r.finishedAt).toLocaleDateString('ru-RU')}
                    </span>
                    <span className={`tnum font-bold ${r.passed ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>
                      {r.score} б.
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
