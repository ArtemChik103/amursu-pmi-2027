import { useEffect, useRef, useState } from 'react';
import { Calculator, Database, Moon, RefreshCw, Sun } from 'lucide-react';
import 'katex/dist/katex.min.css';
import { EXAM_META, SUBJECT_ORDER, SUBJECTS } from './config/examConfig';
import type { AppMode, ExamRecord, ProgressState, SubjectId, TaskItem } from './types';
import {
  addDifficultWord,
  addExamRecord,
  incrementDaily,
  loadProgress,
  recordAttempt,
  removeDifficultWord,
  saveProgress,
  setTaskNote,
  toggleBookmark,
} from './utils/storage';
import { OverviewView } from './components/OverviewView';
import { TodayView } from './components/TodayView';
import { PracticeView } from './components/PracticeView';
import { GeneratorView } from './generators/GeneratorView';
import { ExamSimulator } from './components/ExamSimulator';
import { FlashcardsView } from './components/FlashcardsView';
import { ReferenceView } from './components/ReferenceView';
import { SimpleCalculator } from './components/SimpleCalculator';
import { DataModal } from './components/DataModal';

const MODES: { id: AppMode; label: string }[] = [
  { id: 'overview', label: 'Обзор' },
  { id: 'today', label: 'Сегодня' },
  { id: 'practice', label: 'Тренажёр' },
  { id: 'generator', label: 'Генератор' },
  { id: 'exam', label: 'Экзамен' },
  { id: 'flashcards', label: 'Карточки' },
  { id: 'mistakes', label: 'Ошибки' },
  { id: 'reference', label: 'Справочник' },
];

function getInitialRenderedDark(): boolean {
  try {
    const m = document.querySelector('meta[name="color-scheme"]');
    const content = m?.getAttribute('content');
    if (content === 'dark') return true;
    if (content === 'light') return false;
  } catch {
    // ignore
  }
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function App() {
  const [subject, setSubject] = useState<SubjectId>('math');
  const [mode, setMode] = useState<AppMode>('overview');
  const [practiceTopic, setPracticeTopic] = useState<string>('all');
  const [practiceKey, setPracticeKey] = useState(0);
  const [autoMiniExam, setAutoMiniExam] = useState(false);
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [calcOpen, setCalcOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => getInitialRenderedDark());
  const [updateReg, setUpdateReg] = useState<ServiceWorkerRegistration | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.title = `${SUBJECTS[subject].shortName} — ${MODES.find((m) => m.id === mode)?.label} | АмГУ ПМИ 2027`;
  }, [subject, mode]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return;
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', e.newValue === 'dark' || e.newValue === 'light' ? e.newValue : 'light dark');
      setIsDark(getInitialRenderedDark());
    };
    const onUpdate = (e: Event) => {
      const custom = e as CustomEvent<ServiceWorkerRegistration>;
      setUpdateReg(custom.detail ?? null);
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pwa-update-available', onUpdate);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pwa-update-available', onUpdate);
    };
  }, []);

  const applyUpdate = () => {
    if (updateReg?.waiting) {
      updateReg.waiting.postMessage({ type: 'SKIP_WAITING' });
      navigator.serviceWorker?.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    } else {
      window.location.reload();
    }
  };

  const toggleTheme = () => {
    const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const targetDark = !isDark;
    const targetValue = targetDark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="color-scheme"]');
    try {
      if (targetDark === sysDark) {
        localStorage.removeItem('color-scheme');
        meta?.setAttribute('content', 'light dark');
      } else {
        localStorage.setItem('color-scheme', targetValue);
        meta?.setAttribute('content', targetValue);
      }
    } catch {
      meta?.setAttribute('content', targetValue);
    }
    setIsDark(targetDark);
  };

  const navigate = (nextMode: AppMode, topicFilter?: string) => {
    setMode(nextMode);
    if (topicFilter) {
      setPracticeTopic(topicFilter);
      setPracticeKey((k) => k + 1);
    } else if (nextMode === 'practice') {
      setPracticeTopic('all');
      setPracticeKey((k) => k + 1);
    }
    tabRefs.current[nextMode]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const startMiniExam = (targetSubject: SubjectId) => {
    setSubject(targetSubject);
    setAutoMiniExam(true);
    navigate('exam');
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MODES.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + MODES.length) % MODES.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MODES.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = MODES[nextIdx].id;
      navigate(target);
      tabRefs.current[target]?.focus();
    }
  };

  const handleRecord = (taskId: string, topicId: string, correct: boolean, userAnswer: string) => {
    setProgress((prev) => recordAttempt(prev, { taskId, subject, topicId, correct, userAnswer }));
  };

  const handleRecordAny = (taskId: string, subj: SubjectId, topicId: string, correct: boolean, userAnswer: string) => {
    setProgress((prev) => recordAttempt(prev, { taskId, subject: subj, topicId, correct, userAnswer }));
  };

  const handleToggleBookmark = (taskId: string) => {
    setProgress((prev) => toggleBookmark(prev, taskId));
  };

  const handleSetNote = (taskId: string, note: string) => {
    setProgress((prev) => setTaskNote(prev, taskId, note));
  };

  const handleFinishExam = (
    record: ExamRecord,
    taskResults: { task: TaskItem; correct: boolean; userAnswer: string }[]
  ) => {
    setProgress((prev) => {
      let next = record.id.startsWith('mini-ignore-') ? prev : addExamRecord(prev, record);
      for (const r of taskResults) {
        next = recordAttempt(next, {
          taskId: r.task.id,
          subject: r.task.subject,
          topicId: r.task.topicId,
          correct: r.correct,
          userAnswer: r.userAnswer,
        });
      }
      return next;
    });
  };

  const handleUpdateExam = (
    record: ExamRecord,
    taskResults: { task: TaskItem; correct: boolean; userAnswer: string }[]
  ) => {
    setProgress((prev) => {
      const history = prev.examHistory.map((h) => (h.id === record.id ? record : h));
      let next: ProgressState = { ...prev, examHistory: history };
      for (const r of taskResults) {
        if (r.task.kind === 'extended') {
          const existing = next.attempts[r.task.id];
          if (existing) {
            next = {
              ...next,
              attempts: {
                ...next.attempts,
                [r.task.id]: {
                  ...existing,
                  correct: r.correct,
                  userAnswer: r.userAnswer,
                  intervalDays: r.correct ? Math.max(1, existing.intervalDays) : 0,
                  lastSeenAt: Date.now(),
                  nextReviewAt: r.correct ? Date.now() + 86_400_000 : Date.now(),
                },
              },
            };
          }
        }
      }
      return next;
    });
  };

  const handleRateCard = (cardId: string, known: boolean) => {
    setProgress((prev) =>
      incrementDaily(
        {
          ...prev,
          flashcardStats: {
            ...prev.flashcardStats,
            [cardId]: {
              known,
              seen: (prev.flashcardStats[cardId]?.seen ?? 0) + 1,
              updatedAt: Date.now(),
            },
          },
        },
        'cards'
      )
    );
  };

  const mistakesTotal = Object.values(progress.attempts).filter((a) => !a.correct && a.subject === subject).length;
  const dueTotal = Object.values(progress.attempts).filter((a) => !a.correct || a.nextReviewAt <= Date.now()).length;

  return (
    <div data-subject={subject} className="min-h-screen bg-canvas text-ink">
      <a href="#main-heading" className="skip-link">
        Перейти к основному содержимому
      </a>

      {/* Slim top bar */}
      <header className="no-print sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="flex shrink-0 items-center gap-2 text-left"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
                П
              </span>
              <span className="hidden text-sm font-bold tracking-tight text-ink sm:inline">
                {EXAM_META.university} {EXAM_META.programCode}
              </span>
            </button>

            <nav aria-label="Предметы" className="flex shrink-0 items-center gap-0.5 rounded-lg bg-subtle p-1 sm:gap-1">
              {SUBJECT_ORDER.map((sid) => {
                const active = sid === subject;
                const mobileLabel = sid === 'math' ? 'Мат' : sid === 'physics' ? 'Физ' : 'Рус';
                return (
                  <button
                    key={sid}
                    type="button"
                    data-subject={sid}
                    aria-pressed={active}
                    onClick={() => {
                      setSubject(sid);
                      setPracticeTopic('all');
                      setPracticeKey((k) => k + 1);
                    }}
                    className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold transition-colors sm:px-2.5 ${
                      active
                        ? 'bg-surface text-[var(--subject-accent)] ring-1 ring-line'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span className="sm:hidden">{mobileLabel}</span>
                    <span className="hidden sm:inline">{SUBJECTS[sid].shortName}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCalcOpen((v) => !v)}
              aria-pressed={calcOpen}
              aria-label="Открыть простой калькулятор"
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold ${
                calcOpen ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface text-ink hover:bg-subtle'
              }`}
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Калькулятор</span>
            </button>
            <button
              type="button"
              onClick={() => setDataOpen(true)}
              aria-label="Экспорт, синхронизация и сброс прогресса"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-subtle"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-subtle"
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mode tab bar */}
        <div className="border-t border-line bg-surface">
          <div
            role="tablist"
            aria-label="Режимы подготовки"
            className="no-scrollbar mx-auto flex max-w-[1120px] overflow-x-auto px-3 sm:px-5"
          >
            {MODES.map((m, idx) => {
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  ref={(el) => {
                    tabRefs.current[m.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${m.id}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => navigate(m.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-sm font-semibold transition-colors sm:px-3.5 ${
                    selected ? 'text-accent' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span>{m.label}</span>
                  {m.id === 'mistakes' && mistakesTotal > 0 && (
                    <span className="tnum rounded-full bg-[var(--bad-soft)] px-1.5 py-0.5 text-[11px] font-bold leading-none text-[var(--bad)]">
                      {mistakesTotal}
                    </span>
                  )}
                  {m.id === 'today' && dueTotal > 0 && (
                    <span className="tnum rounded-full bg-accent-soft px-1.5 py-0.5 text-[11px] font-bold leading-none text-accent">
                      {dueTotal}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-3 py-5 sm:px-5 sm:py-6">
        <div role="tabpanel" aria-labelledby={`tab-${mode}`}>
          {mode === 'overview' && (
            <OverviewView
              subject={subject}
              progress={progress}
              onSelectSubject={(s) => setSubject(s)}
              onNavigate={navigate}
              onStartMiniExam={startMiniExam}
            />
          )}
          {mode === 'today' && (
            <TodayView
              progress={progress}
              onUpdateProgress={setProgress}
              onRecord={handleRecordAny}
              onToggleBookmark={handleToggleBookmark}
              onSetNote={handleSetNote}
              onStartMiniExam={startMiniExam}
              onNavigate={(m, s) => {
                if (s) setSubject(s);
                navigate(m);
              }}
            />
          )}
          {mode === 'practice' && (
            <PracticeView
              key={`prac-${subject}-${practiceKey}`}
              subject={subject}
              initialTopic={practiceTopic}
              progress={progress}
              onRecord={handleRecord}
              onToggleBookmark={handleToggleBookmark}
              onSetNote={handleSetNote}
            />
          )}
          {mode === 'mistakes' && (
            <PracticeView
              key={`err-${subject}`}
              subject={subject}
              progress={progress}
              onRecord={handleRecord}
              onToggleBookmark={handleToggleBookmark}
              onSetNote={handleSetNote}
              onlyMistakes
            />
          )}
          {mode === 'generator' && (
            <GeneratorView key={`gen-${subject}`} subject={subject} onRecord={handleRecord} />
          )}
          {mode === 'exam' && (
            <ExamSimulator
              key={`ex-${subject}`}
              subject={subject}
              progress={progress}
              autoStartMini={autoMiniExam}
              onAutoMiniConsumed={() => setAutoMiniExam(false)}
              onFinishExam={handleFinishExam}
              onUpdateExam={handleUpdateExam}
            />
          )}
          {mode === 'flashcards' && (
            <FlashcardsView
              key={`fc-${subject}`}
              subject={subject}
              progress={progress}
              onRateCard={handleRateCard}
              onAddWord={(w) => setProgress((p) => addDifficultWord(p, w))}
              onRemoveWord={(w) => setProgress((p) => removeDifficultWord(p, w))}
            />
          )}
          {mode === 'reference' && <ReferenceView />}
        </div>
      </main>

      <footer className="no-print mt-10 border-t border-line py-4 text-center text-xs text-muted">
        База 2026/2027 (ориентир на поступление {EXAM_META.campaignYear}). Актуальные правила АмГУ перепроверить после 20.01.2027.
      </footer>

      {updateReg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 left-4 z-40 flex items-center gap-3 rounded-xl border border-accent bg-surface px-4 py-2.5 text-xs font-semibold text-ink shadow-xl"
        >
          <span>Доступно обновление тренажёра</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-white"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Обновить
          </button>
        </div>
      )}

      <SimpleCalculator open={calcOpen} onClose={() => setCalcOpen(false)} />
      <DataModal
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        progress={progress}
        onReplace={(next) => setProgress(next)}
      />
    </div>
  );
}
export default App;
