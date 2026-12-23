import type { ExamRecord, SubjectId } from '../types';
import { SUBJECTS } from '../config/examConfig';

interface ScoreChartProps {
  history: ExamRecord[];
  targetTotalScore: number;
}

const COLORS: Record<SubjectId, string> = {
  math: '#1d4ed8',
  physics: '#0f766e',
  russian: '#be123c',
};

export function ScoreChart({ history, targetTotalScore }: ScoreChartProps) {
  const ordered = [...history].sort((a, b) => a.finishedAt - b.finishedAt); // oldest -> newest

  if (ordered.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-canvas p-4 text-center text-xs text-muted">
        Пройди хотя бы один полный пробник — здесь появится график роста баллов по предметам.
      </div>
    );
  }

  const w = 640;
  const h = 210;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const bySubj: Record<SubjectId, ExamRecord[]> = { math: [], physics: [], russian: [] };
  for (const r of ordered) bySubj[r.subject].push(r);

  const maxPts = Math.max(1, ordered.length - 1);
  const xAt = (idx: number) => (ordered.length === 1 ? padL + innerW / 2 : padL + (idx / maxPts) * innerW);
  const yAt = (score: number) => padT + innerH - (Math.max(0, Math.min(100, score)) / 100) * innerH;

  const targetAvg = Math.round(targetTotalScore / 3);

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="h-auto w-full min-w-[320px]"
          role="img"
          aria-label="График результатов пробных экзаменов по шкале 0–100 баллов"
        >
          {[0, 25, 40, 50, 75, 100].map((v) => (
            <g key={v}>
              <line
                x1={padL}
                y1={yAt(v)}
                x2={w - padR}
                y2={yAt(v)}
                stroke={v === 40 ? '#d97706' : 'var(--border)'}
                strokeWidth={v === 40 ? 1.2 : 1}
                strokeDasharray={v === 40 ? '4,3' : undefined}
              />
              <text
                x={padL - 6}
                y={yAt(v) + 3.5}
                fontSize="10"
                textAnchor="end"
                fill="var(--text-muted)"
              >
                {v}
              </text>
            </g>
          ))}

          <line
            x1={padL}
            y1={yAt(targetAvg)}
            x2={w - padR}
            y2={yAt(targetAvg)}
            stroke="#6366f1"
            strokeWidth="1.2"
            strokeDasharray="6,4"
          />
          <text x={w - padR} y={yAt(targetAvg) - 4} fontSize="9.5" textAnchor="end" fill="#6366f1">
            ориентир ~{targetAvg} б./предмет
          </text>

          {(['math', 'physics', 'russian'] as SubjectId[]).map((sid) => {
            const pts = ordered
              .map((rec, i) => ({ rec, i }))
              .filter((x) => x.rec.subject === sid);
            if (pts.length === 0) return null;
            const d = pts
              .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xAt(p.i).toFixed(1)} ${yAt(p.rec.score).toFixed(1)}`)
              .join(' ');
            return (
              <g key={sid}>
                {pts.length > 1 && (
                  <path d={d} fill="none" stroke={COLORS[sid]} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                )}
                {pts.map((p) => (
                  <g key={p.rec.id}>
                    <circle cx={xAt(p.i)} cy={yAt(p.rec.score)} r="4" fill={COLORS[sid]} stroke="var(--surface)" strokeWidth="1.5">
                      <title>
                        {SUBJECTS[sid].shortName}: {p.rec.score} б. ({new Date(p.rec.finishedAt).toLocaleDateString('ru-RU')})
                      </title>
                    </circle>
                  </g>
                ))}
              </g>
            );
          })}

          {ordered.map((r, i) => {
            if (ordered.length > 10 && i % Math.ceil(ordered.length / 8) !== 0 && i !== ordered.length - 1) return null;
            return (
              <text key={r.id} x={xAt(i)} y={h - 8} fontSize="9.5" textAnchor="middle" fill="var(--text-muted)">
                {new Date(r.finishedAt).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
        {(['math', 'physics', 'russian'] as SubjectId[]).map((sid) => (
          <span key={sid} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[sid] }} />
            {SUBJECTS[sid].shortName} ({bySubj[sid].length})
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-3 bg-[#d97706]" />
          порог 40 б.
        </span>
      </div>
    </div>
  );
}
