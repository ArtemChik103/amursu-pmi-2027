import { useState } from 'react';
import { Delete, X } from 'lucide-react';

interface SimpleCalculatorProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Simple arithmetic calculator (allowed on AmurSU Math & Physics — not engineering!).
 * Evaluates strictly via a safe two-stack arithmetic parser (no eval / Function).
 */
function safeEvalExpr(expr: string): number | null {
  const clean = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').replace(/\s+/g, '');
  if (!clean || !/^[0-9+\-*/.()]+$/.test(clean)) return null;

  const tokens: string[] = [];
  let i = 0;
  while (i < clean.length) {
    const ch = clean[i];
    if ('+-*/()'.includes(ch)) {
      // Handle unary minus
      if (ch === '-' && (tokens.length === 0 || '+-*/('.includes(tokens[tokens.length - 1]))) {
        let num = '-';
        i++;
        while (i < clean.length && /[0-9.]/.test(clean[i])) num += clean[i++];
        if (num === '-') return null;
        tokens.push(num);
      } else {
        tokens.push(ch);
        i++;
      }
    } else {
      let num = '';
      while (i < clean.length && /[0-9.]/.test(clean[i])) num += clean[i++];
      tokens.push(num);
    }
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseFactor(): number {
    const t = peek();
    if (t === '(') {
      consume();
      const v = parseExpr();
      if (consume() !== ')') throw new Error('paren');
      return v;
    }
    const n = Number(consume());
    if (!Number.isFinite(n)) throw new Error('num');
    return n;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseFactor();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  try {
    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return Math.round(result * 1e10) / 1e10;
  } catch {
    return null;
  }
}

export function SimpleCalculator({ open, onClose }: SimpleCalculatorProps) {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<string>('');

  if (!open) return null;

  const press = (val: string) => {
    setResult('');
    setExpr((prev) => prev + val);
  };

  const clear = () => {
    setExpr('');
    setResult('');
  };

  const back = () => {
    setResult('');
    setExpr((prev) => prev.slice(0, -1));
  };

  const calc = () => {
    const v = safeEvalExpr(expr);
    if (v === null) {
      setResult('Ошибка');
    } else {
      const formatted = String(v).replace('.', ',');
      setResult(formatted);
    }
  };

  const sqrt = () => {
    const v = safeEvalExpr(expr || '0');
    if (v === null || v < 0) {
      setResult('Ошибка');
      return;
    }
    const r = Math.round(Math.sqrt(v) * 1e8) / 1e8;
    const s = String(r);
    setExpr(s);
    setResult(s.replace('.', ','));
  };

  const keys = [
    ['C', '(', ')', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '√', '='],
  ];

  return (
    <aside
      aria-label="Простой калькулятор"
      className="no-print fixed bottom-4 right-4 z-40 w-[264px] rounded-xl border border-line bg-surface p-3 shadow-2xl"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-muted">Простой калькулятор (как на ВИ)</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть калькулятор"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line text-muted hover:bg-subtle hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mb-2 rounded-lg border border-line bg-subtle px-3 py-2 text-right font-mono">
        <div className="min-h-[18px] truncate text-xs text-muted">{expr || '0'}</div>
        <div className="tnum min-h-[26px] text-lg font-semibold text-ink">{result || ' '}</div>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {keys.flat().map((k) => {
          const isEq = k === '=';
          const isOp = '÷×-+'.includes(k);
          const onClick = () => {
            if (k === 'C') clear();
            else if (k === '=') calc();
            else if (k === '√') sqrt();
            else press(k);
          };
          return (
            <button
              key={k}
              type="button"
              onClick={onClick}
              className={`h-10 rounded-md text-sm font-semibold transition-colors ${
                isEq
                  ? 'bg-accent text-white hover:opacity-90'
                  : isOp
                  ? 'border border-accent-border bg-accent-soft text-accent'
                  : k === 'C'
                  ? 'border border-line bg-[var(--bad-soft)] text-[var(--bad)]'
                  : 'border border-line bg-surface text-ink hover:bg-subtle'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={back}
        className="mt-1.5 inline-flex h-8 w-full items-center justify-center gap-1 rounded-md border border-line text-xs font-medium text-muted hover:bg-subtle hover:text-ink"
      >
        <Delete className="h-3.5 w-3.5" aria-hidden="true" />
        Стереть символ
      </button>
    </aside>
  );
}
