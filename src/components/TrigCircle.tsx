import { useEffect, useState } from 'react';
import { CheckCircle2, Timer, XCircle, Zap } from 'lucide-react';
import { MathText } from './MathText';

interface AngleInfo {
  deg: number;
  rad: string;
  sin: string;
  cos: string;
  tg: string;
  ctg: string;
  quad: string;
  reduction: string;
}

const ANGLES: AngleInfo[] = [
  { deg: 0, rad: '0', sin: '0', cos: '1', tg: '0', ctg: '—', quad: 'Ось Ox⁺', reduction: '$\\sin(2\\pi+\\alpha)=\\sin\\alpha$' },
  { deg: 30, rad: '\\frac{\\pi}{6}', sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tg: '\\frac{\\sqrt{3}}{3}', ctg: '\\sqrt{3}', quad: 'I четверть', reduction: 'Базовый угол' },
  { deg: 45, rad: '\\frac{\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tg: '1', ctg: '1', quad: 'I четверть', reduction: 'Базовый угол' },
  { deg: 60, rad: '\\frac{\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tg: '\\sqrt{3}', ctg: '\\frac{\\sqrt{3}}{3}', quad: 'I четверть', reduction: 'Базовый угол' },
  { deg: 90, rad: '\\frac{\\pi}{2}', sin: '1', cos: '0', tg: '—', ctg: '0', quad: 'Ось Oy⁺', reduction: '$\\sin(\\frac{\\pi}{2}-\\alpha)=\\cos\\alpha$' },
  { deg: 120, rad: '\\frac{2\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tg: '-\\sqrt{3}', ctg: '-\\frac{\\sqrt{3}}{3}', quad: 'II четверть', reduction: '$\\pi - \\frac{\\pi}{3}$: sin +, cos −' },
  { deg: 135, rad: '\\frac{3\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '-\\frac{\\sqrt{2}}{2}', tg: '-1', ctg: '-1', quad: 'II четверть', reduction: '$\\pi - \\frac{\\pi}{4}$: sin +, cos −' },
  { deg: 150, rad: '\\frac{5\\pi}{6}', sin: '\\frac{1}{2}', cos: '-\\frac{\\sqrt{3}}{2}', tg: '-\\frac{\\sqrt{3}}{3}', ctg: '-\\sqrt{3}', quad: 'II четверть', reduction: '$\\pi - \\frac{\\pi}{6}$: sin +, cos −' },
  { deg: 180, rad: '\\pi', sin: '0', cos: '-1', tg: '0', ctg: '—', quad: 'Ось Ox⁻', reduction: '$\\cos(\\pi-\\alpha)=-\\cos\\alpha$' },
  { deg: 210, rad: '\\frac{7\\pi}{6}', sin: '-\\frac{1}{2}', cos: '-\\frac{\\sqrt{3}}{2}', tg: '\\frac{\\sqrt{3}}{3}', ctg: '\\sqrt{3}', quad: 'III четверть', reduction: '$\\pi + \\frac{\\pi}{6}$: sin −, cos −, tg +' },
  { deg: 225, rad: '\\frac{5\\pi}{4}', sin: '-\\frac{\\sqrt{2}}{2}', cos: '-\\frac{\\sqrt{2}}{2}', tg: '1', ctg: '1', quad: 'III четверть', reduction: '$\\pi + \\frac{\\pi}{4}$: sin −, cos −, tg +' },
  { deg: 240, rad: '\\frac{4\\pi}{3}', sin: '-\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tg: '\\sqrt{3}', ctg: '\\frac{\\sqrt{3}}{3}', quad: 'III четверть', reduction: '$\\pi + \\frac{\\pi}{3}$: sin −, cos −, tg +' },
  { deg: 270, rad: '\\frac{3\\pi}{2}', sin: '-1', cos: '0', tg: '—', ctg: '0', quad: 'Ось Oy⁻', reduction: '$\\cos(\\frac{3\\pi}{2}+\\alpha)=\\sin\\alpha$' },
  { deg: 300, rad: '\\frac{5\\pi}{3}', sin: '-\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tg: '-\\sqrt{3}', ctg: '-\\frac{\\sqrt{3}}{3}', quad: 'IV четверть', reduction: '$2\\pi - \\frac{\\pi}{3}$: sin −, cos +' },
  { deg: 315, rad: '\\frac{7\\pi}{4}', sin: '-\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tg: '-1', ctg: '-1', quad: 'IV четверть', reduction: '$2\\pi - \\frac{\\pi}{4}$: sin −, cos +' },
  { deg: 330, rad: '\\frac{11\\pi}{6}', sin: '-\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tg: '-\\frac{\\sqrt{3}}{3}', ctg: '-\\sqrt{3}', quad: 'IV четверть', reduction: '$2\\pi - \\frac{\\pi}{6}$: sin −, cos +' },
];

type FnName = 'sin' | 'cos' | 'tg';

interface QuizQ {
  angle: AngleInfo;
  fn: FnName;
  answer: string;
  options: string[];
}

const VALUE_POOL: Record<FnName, string[]> = {
  sin: ['0', '1', '-1', '\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}'],
  cos: ['0', '1', '-1', '\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '-\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}'],
  tg: ['0', '1', '-1', '\\sqrt{3}', '-\\sqrt{3}', '\\frac{\\sqrt{3}}{3}', '-\\frac{\\sqrt{3}}{3}'],
};

function makeQuiz(): QuizQ {
  const fns: FnName[] = ['sin', 'cos', 'tg'];
  const fn = fns[Math.floor(Math.random() * fns.length)];
  const candidates = ANGLES.filter((a) => a[fn] !== '—');
  const angle = candidates[Math.floor(Math.random() * candidates.length)];
  const ans = angle[fn];
  const distractors = VALUE_POOL[fn].filter((v) => v !== ans);
  for (let i = distractors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
  }
  const options = [ans, ...distractors.slice(0, 3)];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { angle, fn, answer: ans, options };
}

export function TrigCircle() {
  const [selectedDeg, setSelectedDeg] = useState(30);
  const [quizActive, setQuizActive] = useState(false);
  const [quiz, setQuiz] = useState<QuizQ>(() => makeQuiz());
  const [picked, setPicked] = useState<string | null>(null);
  const [leftSec, setLeftSec] = useState(5);
  const [score, setScore] = useState({ ok: 0, total: 0 });

  const info = ANGLES.find((a) => a.deg === selectedDeg) ?? ANGLES[0];

  useEffect(() => {
    if (!quizActive || picked !== null) return;
    const id = window.setInterval(() => {
      setLeftSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setPicked('__timeout__');
          setScore((s) => ({ ok: s.ok, total: s.total + 1 }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [quizActive, picked, quiz]);

  const startQuiz = () => {
    setQuizActive(true);
    setQuiz(makeQuiz());
    setPicked(null);
    setLeftSec(5);
  };

  const nextQuiz = () => {
    setQuiz(makeQuiz());
    setPicked(null);
    setLeftSec(5);
  };

  const answerQuiz = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    setSelectedDeg(quiz.angle.deg);
    setScore((s) => ({ ok: s.ok + (opt === quiz.answer ? 1 : 0), total: s.total + 1 }));
  };

  const cx = 140;
  const cy = 140;
  const R = 100;
  const radVal = (info.deg * Math.PI) / 180;
  const px = cx + R * Math.cos(radVal);
  const py = cy - R * Math.sin(radVal);

  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Zap className="h-4 w-4 text-accent" aria-hidden="true" />
            Интерактивная тригонометрическая окружность
          </h2>
          <p className="text-xs text-muted">
            Нажми на любую точку на окружности. На математике формул нет — это главный визуальный якорь.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (quizActive ? setQuizActive(false) : startQuiz())}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          {quizActive ? 'Закрыть блиц' : 'Блиц 5 сек / угол'}
        </button>
      </div>

      <div className="grid items-center gap-5 md:grid-cols-[290px_1fr]">
        {/* Interactive SVG unit circle */}
        <div className="svg-frame mx-auto w-full max-w-[290px]">
          <svg viewBox="0 0 280 280" width="280" height="280" className="mx-auto block" role="img" aria-label="Тригонометрическая окружность">
            <rect width="280" height="280" fill="#ffffff" />
            <text x="184" y="106" fontSize="8.5" fill="#94a3b8" textAnchor="middle">I (+, +)</text>
            <text x="96" y="106" fontSize="8.5" fill="#94a3b8" textAnchor="middle">II (−, +)</text>
            <text x="96" y="182" fontSize="8.5" fill="#94a3b8" textAnchor="middle">III (−, −)</text>
            <text x="184" y="182" fontSize="8.5" fill="#94a3b8" textAnchor="middle">IV (+, −)</text>

            <line x1="16" y1={cy} x2="266" y2={cy} stroke="#64748b" strokeWidth="1.2" />
            <line x1={cx} y1="264" x2={cx} y2="14" stroke="#64748b" strokeWidth="1.2" />
            <text x="262" y={cy - 6} fontSize="10" fontWeight="bold" fill="#0f172a">cos</text>
            <text x={cx + 6} y="20" fontSize="10" fontWeight="bold" fill="#0f172a">sin</text>

            <circle cx={cx} cy={cy} r={R} fill="none" stroke="#1d4ed8" strokeWidth="1.8" />

            {/* Projections for selected point (hidden during active unanswered quiz!) */}
            {(!quizActive || picked !== null) && (
              <>
                <line x1={cx} y1={cy} x2={px} y2={py} stroke="#1d4ed8" strokeWidth="2.2" />
                <line x1={px} y1={py} x2={px} y2={cy} stroke="#be123c" strokeWidth="1.5" strokeDasharray="3,3" />
                <line x1={px} y1={py} x2={cx} y2={py} stroke="#0f766e" strokeWidth="1.5" strokeDasharray="3,3" />
              </>
            )}

            {ANGLES.map((a) => {
              const r = (a.deg * Math.PI) / 180;
              const ax = cx + R * Math.cos(r);
              const ay = cy - R * Math.sin(r);
              const lx = cx + (R + 18) * Math.cos(r);
              const ly = cy - (R + 18) * Math.sin(r);
              const active = a.deg === info.deg && (!quizActive || picked !== null);
              return (
                <g
                  key={a.deg}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${a.deg} градусов`}
                  onClick={() => setSelectedDeg(a.deg)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDeg(a.deg);
                    }
                  }}
                >
                  <circle cx={ax} cy={ay} r={active ? 6.5 : 4.2} fill={active ? '#dc2626' : '#ffffff'} stroke={active ? '#991b1b' : '#1d4ed8'} strokeWidth="1.8" />
                  <circle cx={ax} cy={ay} r="10" fill="transparent" />
                  <text x={lx} y={ly + 3.5} fontSize="8.5" fontWeight={active ? 'bold' : 'normal'} textAnchor="middle" fill={active ? '#dc2626' : '#475569'}>
                    {a.deg}°
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right panel: inspector or 5-sec blitz quiz */}
        {!quizActive ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tnum rounded-md bg-accent px-2.5 py-1 text-sm font-bold text-white">{info.deg}°</span>
              <span className="rounded-md bg-accent-soft px-2.5 py-1 text-sm font-semibold text-accent">
                <MathText text={`$${info.rad}$`} />
              </span>
              <span className="rounded-md border border-line bg-canvas px-2 py-1 text-xs font-semibold text-muted">
                {info.quad}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: 'sin α', val: info.sin, cls: 'text-[#be123c]' },
                { label: 'cos α', val: info.cos, cls: 'text-[#0f766e]' },
                { label: 'tg α', val: info.tg, cls: 'text-ink' },
                { label: 'ctg α', val: info.ctg, cls: 'text-ink' },
              ].map((cell) => (
                <div key={cell.label} className="rounded-lg border border-line bg-canvas p-2.5 text-center">
                  <div className="text-[11px] font-semibold text-muted">{cell.label}</div>
                  <div className={`mt-1 text-base font-bold ${cell.cls}`}>
                    <MathText text={cell.val === '—' ? '—' : `$${cell.val}$`} />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-line bg-subtle px-3 py-2 text-xs text-ink">
              <strong>Приведение: </strong>
              <MathText text={info.reduction} />
            </div>

            <div className="flex flex-wrap gap-1">
              {ANGLES.map((a) => (
                <button
                  key={a.deg}
                  type="button"
                  onClick={() => setSelectedDeg(a.deg)}
                  className={`tnum rounded border px-2 py-1 text-[11px] font-semibold ${
                    a.deg === info.deg ? 'border-accent bg-accent text-white' : 'border-line bg-canvas text-muted hover:text-ink'
                  }`}
                >
                  {a.deg}°
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-accent-border bg-accent-soft p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-accent">Блиц-тренажёр · счёт {score.ok} / {score.total}</span>
              <span
                className={`tnum rounded-md px-2 py-0.5 font-mono font-bold ${
                  leftSec <= 2 ? 'bg-[var(--bad-soft)] text-[var(--bad)]' : 'bg-surface text-ink'
                }`}
              >
                {leftSec} с
              </span>
            </div>

            <div className="py-2 text-center text-2xl font-bold text-ink">
              <MathText text={`$\\${quiz.fn}\\left(${quiz.angle.rad}\\right) = \\; ?$`} />
              <div className="mt-1 text-xs font-medium text-muted">({quiz.angle.deg}°)</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {quiz.options.map((opt) => {
                const isRight = picked !== null && opt === quiz.answer;
                const isWrong = picked === opt && opt !== quiz.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => answerQuiz(opt)}
                    className={`rounded-lg border px-3 py-2.5 text-base font-bold transition-colors ${
                      isRight
                        ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                        : isWrong
                        ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                        : 'border-line bg-surface text-ink hover:border-accent'
                    }`}
                  >
                    <MathText text={`$${opt}$`} />
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${picked === quiz.answer ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>
                  {picked === quiz.answer ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {picked === '__timeout__' ? 'Время вышло!' : picked === quiz.answer ? 'Точно!' : 'Мимо!'}
                </span>
                <button
                  type="button"
                  onClick={nextQuiz}
                  className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Следующий угол
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
