import { useEffect, useMemo, useState } from 'react';
import { BookMarked, CheckCircle2, Play, RotateCcw, Timer, Trash2, XCircle } from 'lucide-react';
import { formatDuration } from '../utils/answerCheck';

interface BlitzItem {
  id: string;
  cat: 'Ударения' | 'Паронимы' | 'Род' | 'Н / НН';
  prompt: string;
  options: [string, string];
  ans: 0 | 1;
  word: string;
  note: string;
}

const BLITZ_POOL: BlitzItem[] = [
  { id: 'b1', cat: 'Ударения', prompt: 'Как верно поставить ударение?', options: ['зво́нит', 'звони́т'], ans: 1, word: 'звони́т', note: 'Всегда на окончание: звони́шь, звони́т, звоня́т.' },
  { id: 'b2', cat: 'Ударения', prompt: 'Как верно?', options: ['то́рты', 'торты́'], ans: 0, word: 'то́рты', note: 'Неподвижное ударение на основе: то́ртов.' },
  { id: 'b3', cat: 'Ударения', prompt: 'Как верно?', options: ['ба́нты', 'банты́'], ans: 0, word: 'ба́нты', note: 'Как то́рты и ша́рфы: ба́нтов.' },
  { id: 'b4', cat: 'Ударения', prompt: 'Как верно?', options: ['ща́вель', 'щаве́ль'], ans: 1, word: 'щаве́ль', note: 'Ударение на второй слог.' },
  { id: 'b5', cat: 'Ударения', prompt: 'Как верно?', options: ['кра́сивее', 'краси́вее'], ans: 1, word: 'краси́вее', note: 'Сравнительная степень: от краси́вый.' },
  { id: 'b6', cat: 'Ударения', prompt: 'Как верно?', options: ['до́говор', 'догово́р'], ans: 1, word: 'догово́р', note: 'Мн.ч. догово́ры.' },
  { id: 'b7', cat: 'Ударения', prompt: 'Как верно?', options: ['свёкла', 'свекла́'], ans: 0, word: 'свёкла', note: 'Буква Ё всегда ударная.' },
  { id: 'b8', cat: 'Ударения', prompt: 'Как верно?', options: ['жа́люзи', 'жалюзи́'], ans: 1, word: 'жалюзи́', note: 'Французское слово — ударение на последний слог.' },
  { id: 'b9', cat: 'Ударения', prompt: 'Как верно?', options: ['средства́', 'сре́дства'], ans: 1, word: 'сре́дства', note: 'Ударение на Е.' },
  { id: 'b10', cat: 'Ударения', prompt: 'Как верно?', options: ['катало́г', 'ката́лог'], ans: 0, word: 'катало́г', note: 'Как диало́г, моноло́г.' },
  { id: 'b11', cat: 'Ударения', prompt: 'Как верно?', options: ['по́няла', 'поняла́'], ans: 1, word: 'поняла́', note: 'В ж.р. прошедшего времени на окончание.' },
  { id: 'b12', cat: 'Ударения', prompt: 'Как верно?', options: ['ту́фля', 'туфля́'], ans: 0, word: 'ту́фля', note: 'В Р.п. мн.ч. — ту́фель.' },
  { id: 'b13', cat: 'Паронимы', prompt: '«_____ очки перед чтением»', options: ['одеть', 'надеть'], ans: 1, word: 'надеть очки', note: 'Одеть Надежду, надеть одежду.' },
  { id: 'b14', cat: 'Паронимы', prompt: '«_____ результат проекта»', options: ['эффективный', 'эффектный'], ans: 0, word: 'эффективный результат', note: 'Дающий пользу/результат — эффективный.' },
  { id: 'b15', cat: 'Паронимы', prompt: '«_____ конкурса пианистов»', options: ['дипломат', 'дипломант'], ans: 1, word: 'дипломант конкурса', note: 'Награждённый дипломом — дипломант.' },
  { id: 'b16', cat: 'Паронимы', prompt: '«_____ письма» (получатель)', options: ['адресат', 'адресант'], ans: 0, word: 'адресат (получатель)', note: 'Адресант — отправитель.' },
  { id: 'b17', cat: 'Паронимы', prompt: '«_____ талон на ноутбук»', options: ['гарантийный', 'гарантированный'], ans: 0, word: 'гарантийный талон', note: 'Обеспеченный успех — гарантированный.' },
  { id: 'b18', cat: 'Паронимы', prompt: '«_____ в физике» (незнайка)', options: ['невежа', 'невежда'], ans: 1, word: 'невежда (не ведает)', note: 'Грубиян — невежа.' },
  { id: 'b19', cat: 'Паронимы', prompt: '«_____ услугу клиенту»', options: ['предоставить', 'представить'], ans: 0, word: 'предоставить услугу', note: 'Представить — показать/познакомить.' },
  { id: 'b20', cat: 'Паронимы', prompt: '«_____ влага / вода»', options: ['живительная', 'живучая'], ans: 0, word: 'живительная вода', note: 'Возвращающая силы — живительная.' },
  { id: 'b21', cat: 'Род', prompt: 'Какого рода «тюль»?', options: ['мужского (белый)', 'женского (белая)'], ans: 0, word: 'тюль (м.р.)', note: 'Белый тюль, как рояль и шампунь.' },
  { id: 'b22', cat: 'Род', prompt: 'Какого рода «бра» (светильник)?', options: ['мужского', 'среднего'], ans: 1, word: 'бра (ср.р.)', note: 'Неодушевлённое несклоняемое — яркое бра.' },
  { id: 'b23', cat: 'Род', prompt: 'Какого рода «шампунь»?', options: ['мужского', 'женского'], ans: 0, word: 'шампунь (м.р.)', note: 'Мой шампунь.' },
  { id: 'b24', cat: 'Род', prompt: 'Какого рода «авеню»?', options: ['женского (широкая)', 'мужского (широкий)'], ans: 0, word: 'авеню (ж.р.)', note: 'Главное слово «улица» (ж.р.).' },
  { id: 'b25', cat: 'Род', prompt: 'Какого рода «салями»?', options: ['среднего', 'женского'], ans: 1, word: 'салями (ж.р.)', note: 'Главное слово «колбаса» (ж.р.).' },
  { id: 'b26', cat: 'Род', prompt: 'Какого рода аббревиатура «ООН»?', options: ['женского', 'мужского'], ans: 0, word: 'ООН (ж.р.)', note: 'Организация Объединённых Наций.' },
  { id: 'b27', cat: 'Н / НН', prompt: '«жаре..ая картошка»', options: ['Н', 'НН'], ans: 0, word: 'жареная картошка', note: 'Нет приставки, несов. вид, нет зависимых слов.' },
  { id: 'b28', cat: 'Н / НН', prompt: '«жаре..ая с луком картошка»', options: ['Н', 'НН'], ans: 1, word: 'жаренная с луком', note: 'Есть зависимое слово — причастие, НН.' },
  { id: 'b29', cat: 'Н / НН', prompt: '«ветре..ый день»', options: ['Н', 'НН'], ans: 0, word: 'ветреный день', note: 'Слово-исключение с Н (но: безветренный).' },
  { id: 'b30', cat: 'Н / НН', prompt: '«оловя..ый солдатик»', options: ['Н', 'НН'], ans: 1, word: 'оловянный', note: 'Исключение: стеклянный, оловянный, деревянный.' },
  { id: 'b31', cat: 'Н / НН', prompt: '«серебря..ое кольцо»', options: ['Н', 'НН'], ans: 0, word: 'серебряное', note: 'Суффикс -ян-.' },
  { id: 'b32', cat: 'Н / НН', prompt: '«авиацио..ый завод»', options: ['Н', 'НН'], ans: 1, word: 'авиационный', note: 'Суффикс -онн- всегда НН.' },
];

interface RussianBlitzProps {
  difficultWords: string[];
  onAddWord: (word: string) => void;
  onRemoveWord: (word: string) => void;
}

export function RussianBlitz({ difficultWords, onAddWord, onRemoveWord }: RussianBlitzProps) {
  const [cat, setCat] = useState<'Все' | BlitzItem['cat']>('Все');
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [manualWord, setManualWord] = useState('');

  const deck = useMemo(() => {
    const base = cat === 'Все' ? BLITZ_POOL : BLITZ_POOL.filter((b) => b.cat === cat);
    const copy = [...base];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [cat, running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const start = () => {
    setRunning(true);
    setTimeLeft(120);
    setIdx(0);
    setScore({ ok: 0, total: 0 });
    setLastFeedback(null);
  };

  const current = deck[idx % Math.max(1, deck.length)];

  const pick = (choice: 0 | 1) => {
    if (!current || !running) return;
    const ok = choice === current.ans;
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    if (!ok) onAddWord(current.word);
    setLastFeedback({
      ok,
      text: `${ok ? 'Верно' : 'Ошибка — добавлено в словарь'}: ${current.word}. ${current.note}`,
    });
    setIdx((i) => i + 1);
  };

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Timer className="h-4 w-4 text-accent" aria-hidden="true" />
              Блиц на 2 минуты: ударения, паронимы, род, Н/НН
            </h2>
            <p className="text-xs text-muted">
              Ошибки автоматически попадают в твой личный словарь трудных слов ниже.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="tnum rounded-md border border-line bg-canvas px-2.5 py-1 font-mono text-sm font-bold text-ink">
              {formatDuration(timeLeft)}
            </span>
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              {running ? <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
              {running ? 'Начать заново' : 'Старт 2 мин'}
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {(['Все', 'Ударения', 'Паронимы', 'Род', 'Н / НН'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCat(c);
                setIdx(0);
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                cat === c ? 'border-accent bg-accent text-white' : 'border-line bg-canvas text-ink'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {running && current ? (
          <div className="space-y-3 rounded-xl border border-accent-border bg-accent-soft/50 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="rounded bg-surface px-2 py-0.5 font-semibold text-accent">{current.cat}</span>
              <span className="tnum font-semibold text-ink">
                Счёт: <span className="text-[var(--ok)]">{score.ok}</span> / {score.total}
              </span>
            </div>
            <div className="text-center text-lg font-bold text-ink">{current.prompt}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {current.options.map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => pick(i as 0 | 1)}
                  className="rounded-lg border border-line bg-surface px-4 py-3 text-base font-bold text-ink transition-colors hover:border-accent hover:bg-accent-soft"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          score.total > 0 && (
            <div className="rounded-lg border border-[var(--ok)] bg-[var(--ok-soft)] p-3 text-sm font-semibold text-ink">
              Раунд окончен! Результат: <span className="tnum">{score.ok} / {score.total}</span> (
              <span className="tnum">{Math.round((score.ok / score.total) * 100)}%</span>).
            </div>
          )
        )}

        {lastFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
              lastFeedback.ok
                ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                : 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
            }`}
          >
            {lastFeedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
            <span>{lastFeedback.text}</span>
          </div>
        )}
      </section>

      {/* Personal difficult words dictionary */}
      <section className="rounded-xl border border-line bg-surface p-4">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
          <BookMarked className="h-4 w-4 text-accent" aria-hidden="true" />
          Личный словарь трудных слов ({difficultWords.length})
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualWord.trim()) {
              onAddWord(manualWord.trim());
              setManualWord('');
            }
          }}
          className="mb-3 flex gap-2"
        >
          <input
            type="text"
            value={manualWord}
            onChange={(e) => setManualWord(e.target.value)}
            placeholder="Добавить слово (например: балова́ть)"
            className="h-9 flex-1 rounded-md border border-line bg-canvas px-3 text-sm text-ink"
          />
          <button
            type="submit"
            className="rounded-md bg-accent px-3 text-xs font-semibold text-white hover:opacity-90"
          >
            Добавить
          </button>
        </form>
        {difficultWords.length === 0 ? (
          <p className="text-xs text-muted">Словарь пока пуст — ошибочные слова из блица попадут сюда автоматически.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {difficultWords.map((w) => (
              <span
                key={w}
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-semibold text-ink"
              >
                {w}
                <button
                  type="button"
                  onClick={() => onRemoveWord(w)}
                  aria-label={`Удалить ${w}`}
                  className="text-muted hover:text-[var(--bad)]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
