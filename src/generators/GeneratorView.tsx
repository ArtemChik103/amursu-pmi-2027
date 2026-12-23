import { useState } from 'react';
import { RefreshCw, Shuffle } from 'lucide-react';
import { MATH_GENERATORS } from '../generators/mathGenerators';
import { PHYSICS_GENERATORS } from '../generators/physicsGenerators';
import { TASKS_BY_SUBJECT } from '../data';
import { SUBJECTS } from '../config/examConfig';
import type { SubjectId, TaskItem } from '../types';
import { TaskCard } from '../components/TaskCard';

interface GeneratorViewProps {
  subject: SubjectId;
  onRecord: (taskId: string, topicId: string, correct: boolean, userAnswer: string) => void;
}

export function GeneratorView({ subject, onRecord }: GeneratorViewProps) {
  const gens = subject === 'math' ? MATH_GENERATORS : subject === 'physics' ? PHYSICS_GENERATORS : [];
  const [selectedGenId, setSelectedGenId] = useState<string>(gens[0]?.id ?? 'all');
  const [task, setTask] = useState<TaskItem>(() => {
    if (gens.length > 0) return gens[0].generate();
    const ru = TASKS_BY_SUBJECT.russian;
    return ru[Math.floor(Math.random() * ru.length)];
  });
  const [streak, setStreak] = useState({ ok: 0, total: 0 });

  const nextTask = (overrideId?: string) => {
    const id = overrideId ?? selectedGenId;
    if (subject === 'russian') {
      const ru = TASKS_BY_SUBJECT.russian;
      const pick = ru[Math.floor(Math.random() * ru.length)];
      setTask(pick);
      return;
    }
    const g = id === 'all' ? gens[Math.floor(Math.random() * gens.length)] : gens.find((x) => x.id === id) ?? gens[0];
    setTask(g.generate());
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-ink">
            {subject === 'russian'
              ? 'Случайная разминка: Русский язык'
              : `Бесконечный генератор: ${SUBJECTS[subject].shortName}`}
          </h1>
          <p className="text-xs text-muted">
            {subject === 'russian'
              ? 'Случайный вопрос из банка 300 уникальных заданий с перемешиванием вариантов ответа.'
              : 'Каждое нажатие генерирует новые числа, графики SVG и проверенный ответ.'}
          </p>
        </div>
        <div className="tnum rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink">
          Серия: <span className="text-[var(--ok)]">{streak.ok}</span> / {streak.total}
        </div>
      </div>

      {gens.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedGenId('all');
              nextTask('all');
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedGenId === 'all'
                ? 'border-accent bg-accent text-white'
                : 'border-line bg-surface text-ink hover:bg-subtle'
            }`}
          >
            Все шаблоны вперемешку
          </button>
          {gens.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setSelectedGenId(g.id);
                nextTask(g.id);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedGenId === g.id
                  ? 'border-accent bg-accent text-white'
                  : 'border-line bg-surface text-ink hover:bg-subtle'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}

      <TaskCard
        task={task}
        shuffleOptions={subject === 'russian'}
        onResult={(ok, ans) => {
          setStreak((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
          // Save Russian bank items to persistent progress; generated math/phys only record if wrong
          if (subject === 'russian' || !ok) {
            onRecord(task.id, task.topicId, ok, ans);
          }
        }}
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => nextTask()}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          {subject === 'russian' ? <Shuffle className="h-4 w-4" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          Следующая задача
        </button>
      </div>
    </div>
  );
}
