import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { ProgressState } from '../types';
import { createEmptyProgress, exportProgressJson, parseImportedProgress } from '../utils/storage';

interface DataModalProps {
  open: boolean;
  onClose: () => void;
  progress: ProgressState;
  onReplace: (next: ProgressState) => void;
}

export function DataModal({ open, onClose, progress, onReplace }: DataModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setStatus(null);
      setConfirmReset(false);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  // Fallback light dismiss where closedby is unsupported
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const handleClose = () => {
      dlg.returnValue = '';
      onClose();
    };
    dlg.addEventListener('close', handleClose);
    const outside = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOut = false;
    const onDown = (e: PointerEvent) => {
      pressedOut = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOut && outside(e)) {
        dlg.close();
      }
    };
    dlg.addEventListener('pointerdown', onDown);
    dlg.addEventListener('pointerup', onUp);
    return () => {
      dlg.removeEventListener('close', handleClose);
      dlg.removeEventListener('pointerdown', onDown);
      dlg.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  const handleExport = () => {
    const blob = new Blob([exportProgressJson(progress)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amursu-pmi-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({ kind: 'ok', text: 'Резервная копия JSON скачана.' });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const next = parseImportedProgress(txt);
      onReplace(next);
      setStatus({
        kind: 'ok',
        text: `Загружено: ${Object.keys(next.attempts).length} попыток и ${next.examHistory.length} пробников.`,
      });
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Не удалось прочитать JSON.' });
    }
    e.target.value = '';
  };

  const totalAttempts = Object.keys(progress.attempts).length;

  return (
    <dialog ref={ref} aria-labelledby="data-dialog-title" {...({ closedby: 'any' } as Record<string, string>)}>
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
          <h1 id="data-dialog-title" className="text-lg font-bold text-ink">
            Прогресс и резервная копия
          </h1>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Закрыть окно"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-4 text-sm text-muted">
          Все результаты хранятся локально в этом браузере ({totalAttempts} решённых задач, {progress.examHistory.length}{' '}
          пробников, {progress.bookmarks.length} закладок). Экспортируй JSON, чтобы перенести прогресс между ПК и
          телефоном.
        </p>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            autoFocus
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Скачать JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Загрузить JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
        </div>

        <div className="mb-4 rounded-lg border border-line bg-subtle p-3">
          <label htmlFor="target-score-input" className="mb-1 block text-xs font-semibold text-ink">
            Целевая сумма баллов (для ориентира на бюджет ПМИ)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="target-score-input"
              type="number"
              min={121}
              max={300}
              value={progress.targetTotalScore}
              onChange={(e) => {
                const v = Math.max(121, Math.min(300, Number(e.target.value) || 225));
                onReplace({ ...progress, targetTotalScore: v });
              }}
              className="tnum w-24 rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm font-semibold text-ink"
            />
            <span className="text-xs text-muted">из 300 (порог 3 экзаменов = 121 балл)</span>
          </div>
        </div>

        {status && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-4 rounded-lg px-3 py-2 text-sm font-medium ${
              status.kind === 'ok'
                ? 'border border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                : 'border border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
            }`}
          >
            {status.text}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line pt-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[var(--bad)] hover:bg-[var(--bad-soft)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Сбросить весь прогресс
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onReplace(createEmptyProgress());
                  setConfirmReset(false);
                  setStatus({ kind: 'ok', text: 'Весь прогресс очищен.' });
                }}
                className="rounded-md bg-[var(--bad)] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Подтвердить сброс
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-md border border-line px-3 py-1.5 text-xs font-semibold text-ink"
              >
                Отмена
              </button>
            </div>
          )}
          <form method="dialog">
            <button
              type="submit"
              className="rounded-lg border border-line bg-surface px-4 py-1.5 text-sm font-semibold text-ink hover:bg-subtle"
            >
              Закрыть
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
