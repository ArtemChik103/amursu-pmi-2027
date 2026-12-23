import { useMemo, useState } from 'react';
import { Check, Compass, RotateCw, X } from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { PHYSICS_GENERATORS } from '../generators/physicsGenerators';
import { SUBJECTS } from '../config/examConfig';
import type { ProgressState, SubjectId, TaskItem } from '../types';
import { MathText } from './MathText';
import { TaskCard } from './TaskCard';
import { TrigCircle } from './TrigCircle';
import { RussianBlitz } from './RussianBlitz';

interface FlashcardsViewProps {
  subject: SubjectId;
  progress: ProgressState;
  onRateCard: (cardId: string, known: boolean) => void;
  onAddWord: (word: string) => void;
  onRemoveWord: (word: string) => void;
}

export function FlashcardsView({ subject, progress, onRateCard, onAddWord, onRemoveWord }: FlashcardsViewProps) {
  const allCards = useMemo(() => FLASHCARDS.filter((c) => c.subject === subject), [subject]);
  const categories = useMemo(
    () => Array.from(new Set(allCards.map((c) => c.category))),
    [allCards]
  );

  const [cat, setCat] = useState<string>('all');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [handDrill, setHandDrill] = useState<TaskItem | null>(null);

  const cards = useMemo(
    () => (cat === 'all' ? allCards : allCards.filter((c) => c.category === cat)),
    [allCards, cat]
  );
  const safeIdx = cards.length ? idx % cards.length : 0;
  const current = cards[safeIdx];
  const knownCount = allCards.filter((c) => progress.flashcardStats[c.id]?.known).length;

  const rate = (known: boolean) => {
    if (!current) return;
    onRateCard(current.id, known);
    setFlipped(false);
    setIdx((i) => (i + 1) % cards.length);
  };

  const startHandTrainer = () => {
    const gen = PHYSICS_GENERATORS.find((g) => g.id === 'p-lorentz-hand');
    if (gen) setHandDrill(gen.generate());
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-ink">
            Карточки наизусть: {SUBJECTS[subject].shortName}
          </h1>
          <p className="text-xs text-muted">
            То, что нужно помнить без справочника на экзамене. Выучено:{' '}
            <strong className="tnum text-ink">
              {knownCount} / {allCards.length}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCat('all');
              setIdx(0);
              setFlipped(false);
            }}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
              cat === 'all' ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-ink'
            }`}
          >
            Все
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCat(c);
                setIdx(0);
                setFlipped(false);
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                cat === c ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-ink'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {current && (
        <div className="mx-auto max-w-xl">
          <div className="flip-stage">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? 'Показать вопрос' : 'Перевернуть карточку и показать ответ'}
              className={`flip-card relative block min-h-[240px] w-full rounded-xl text-left ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              <div className="flip-face flex min-h-[240px] w-full flex-col justify-between rounded-xl border border-line bg-surface p-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-accent-soft px-2 py-0.5 font-semibold text-accent">
                    {current.category}
                  </span>
                  <span className="tnum text-muted">
                    {safeIdx + 1} / {cards.length}
                  </span>
                </div>
                <div className="my-4 text-center text-lg font-bold leading-snug text-ink">
                  <MathText text={current.front} />
                </div>
                <div className="inline-flex items-center justify-center gap-1.5 text-xs text-muted">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Нажми, чтобы перевернуть
                </div>
              </div>

              <div className="flip-face flip-back absolute inset-0 flex min-h-[240px] w-full flex-col justify-between rounded-xl border border-accent bg-accent-soft p-6">
                <div className="text-xs font-semibold text-accent">{current.category} · ответ</div>
                <div className="my-3 text-center text-base leading-relaxed text-ink">
                  <MathText text={current.back} as="div" />
                  {current.extra && (
                    <div className="mt-2 rounded-md border border-line bg-surface px-3 py-1.5 text-xs text-muted">
                      <MathText text={current.extra} />
                    </div>
                  )}
                </div>
                <div className="text-center text-xs text-muted">Нажми, чтобы вернуть вопрос</div>
              </div>
            </button>
          </div>

          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => rate(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bad)] bg-[var(--bad-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--bad)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Повторить
            </button>
            <button
              type="button"
              onClick={() => rate(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Знаю
            </button>
          </div>
        </div>
      )}

      {/* Subject-specific interactive drills */}
      {subject === 'math' && <TrigCircle />}

      {subject === 'physics' && (
        <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
                Интерактивный тренажёр: Правило левой руки (+ / − заряд)
              </h2>
              <p className="text-xs text-muted">Особый акцент с видеоконсультации Голубевой И.А.</p>
            </div>
            <button
              type="button"
              onClick={startHandTrainer}
              className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              {handDrill ? 'Новая ситуация' : 'Запустить тренажёр'}
            </button>
          </div>
          {handDrill && <TaskCard task={handDrill} enableHotkeys />}
        </section>
      )}

      {subject === 'russian' && (
        <RussianBlitz
          difficultWords={progress.difficultWords ?? []}
          onAddWord={onAddWord}
          onRemoveWord={onRemoveWord}
        />
      )}
    </div>
  );
}
