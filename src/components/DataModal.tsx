import { useEffect, useRef, useState } from 'react';
import { CloudDownload, CloudUpload, Copy, Download, RotateCcw, Upload, X } from 'lucide-react';
import { SUBJECT_ORDER, SUBJECTS } from '../config/examConfig';
import type { ProgressState, SubjectId } from '../types';
import {
  createEmptyProgress,
  decodeCompactCode,
  encodeCompactCode,
  exportProgressJson,
  parseImportedProgress,
  resetSubjectProgress,
} from '../utils/storage';
import { clearGistConfig, loadGistConfig, pullFromGist, pushToGist, saveGistConfig } from '../utils/gistSync';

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
  const [confirmReset, setConfirmReset] = useState<null | 'all' | SubjectId>(null);
  const [codeInput, setCodeInput] = useState('');
  const [gistToken, setGistToken] = useState('');
  const [gistId, setGistId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setStatus(null);
      setConfirmReset(null);
      setCodeInput('');
      const cfg = loadGistConfig();
      setGistToken(cfg.token);
      setGistId(cfg.gistId);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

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

  const handleCopyCode = async () => {
    try {
      const code = await encodeCompactCode(progress);
      setCodeInput(code);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        setStatus({ kind: 'ok', text: `Код переноса скопирован (${code.length} симв.). Вставь его на телефоне.` });
      } else {
        setStatus({ kind: 'ok', text: 'Код переноса сформирован в поле ниже — скопируй вручную.' });
      }
    } catch {
      setStatus({ kind: 'err', text: 'Не удалось сформировать код переноса.' });
    }
  };

  const handleImportCode = async () => {
    try {
      const next = await decodeCompactCode(codeInput);
      onReplace(next);
      setStatus({
        kind: 'ok',
        text: `Код применён: ${Object.keys(next.attempts).length} попыток и ${next.examHistory.length} пробников.`,
      });
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Неверный код переноса.' });
    }
  };

  const handleGistPush = async () => {
    setBusy(true);
    try {
      const saved = await pushToGist(progress, { token: gistToken, gistId });
      setGistId(saved.gistId);
      setStatus({ kind: 'ok', text: `Сохранено в приватный Gist: ${saved.gistId}` });
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Ошибка отправки в Gist.' });
    } finally {
      setBusy(false);
    }
  };

  const handleGistPull = async () => {
    setBusy(true);
    try {
      const { state, cfg } = await pullFromGist({ token: gistToken, gistId });
      saveGistConfig(cfg);
      onReplace(state);
      setStatus({ kind: 'ok', text: `Загружено из Gist: ${Object.keys(state.attempts).length} попыток.` });
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Ошибка загрузки из Gist.' });
    } finally {
      setBusy(false);
    }
  };

  const totalAttempts = Object.keys(progress.attempts).length;

  return (
    <dialog
      ref={ref}
      aria-labelledby="data-dialog-title"
      className="max-h-[90vh] w-[min(94vw,560px)] overflow-y-auto"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
          <h1 id="data-dialog-title" className="text-lg font-bold text-ink">
            Прогресс, синхронизация и сброс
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

        <p className="mb-3 text-xs text-muted">
          Локально в браузере: <strong className="tnum text-ink">{totalAttempts}</strong> попыток,{' '}
          <strong className="tnum text-ink">{progress.examHistory.length}</strong> пробников,{' '}
          <strong className="tnum text-ink">{progress.bookmarks.length}</strong> закладок,{' '}
          <strong className="tnum text-ink">{Object.keys(progress.notes).length}</strong> заметок.
        </p>

        {/* JSON backup */}
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            autoFocus
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Скачать JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-subtle"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Загрузить JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
        </div>

        {/* Compact transfer code */}
        <div className="mb-4 space-y-2 rounded-lg border border-line bg-canvas p-3">
          <div className="text-xs font-bold text-ink">Быстрый код переноса (ПК ↔ телефон без файлов)</div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-subtle"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Сформировать и скопировать код
            </button>
            <button
              type="button"
              disabled={!codeInput.trim()}
              onClick={handleImportCode}
              className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              Применить код
            </button>
          </div>
          <textarea
            rows={2}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Вставь сюда код вида pmiz:... или pmi1:..."
            className="w-full rounded border border-line bg-surface px-2 py-1 font-mono text-[11px] text-ink"
          />
        </div>

        {/* Private GitHub Gist sync */}
        <div className="mb-4 space-y-2 rounded-lg border border-line bg-canvas p-3">
          <div className="text-xs font-bold text-ink">Синхронизация через приватный GitHub Gist</div>
          <p className="text-[11px] text-muted">
            Токен с правом <code className="rounded bg-subtle px-1 font-mono">gist</code> хранится только в этом браузере и не попадает в JSON/Gist.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="password"
              value={gistToken}
              onChange={(e) => setGistToken(e.target.value)}
              placeholder="GitHub PAT (ghp_...)"
              aria-label="GitHub токен с правом gist"
              className="h-8 rounded border border-line bg-surface px-2 text-xs text-ink"
            />
            <input
              type="text"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
              placeholder="Gist ID (пусто = создать новый)"
              aria-label="ID приватного Gist"
              className="h-8 rounded border border-line bg-surface px-2 font-mono text-xs text-ink"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || !gistToken.trim()}
              onClick={handleGistPush}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
              Сохранить в Gist
            </button>
            <button
              type="button"
              disabled={busy || !gistToken.trim() || !gistId.trim()}
              onClick={handleGistPull}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
            >
              <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
              Загрузить из Gist
            </button>
            {(gistToken || gistId) && (
              <button
                type="button"
                onClick={() => {
                  clearGistConfig();
                  setGistToken('');
                  setGistId('');
                  setStatus({ kind: 'ok', text: 'Настройки Gist удалены из браузера.' });
                }}
                className="rounded-md px-2 py-1.5 text-xs font-semibold text-muted hover:text-[var(--bad)]"
              >
                Забыть токен
              </button>
            )}
          </div>
        </div>

        {/* Target score */}
        <div className="mb-4 rounded-lg border border-line bg-subtle p-3">
          <label htmlFor="target-score-input" className="mb-1 block text-xs font-semibold text-ink">
            Целевая сумма баллов (ориентир на бюджет ПМИ)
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
            className={`mb-4 rounded-lg px-3 py-2 text-xs font-semibold ${
              status.kind === 'ok'
                ? 'border border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                : 'border border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
            }`}
          >
            {status.text}
          </div>
        )}

        {/* Per-subject and full reset */}
        <div className="space-y-2 border-t border-line pt-3">
          <div className="text-xs font-semibold text-muted">Сброс прогресса</div>
          {confirmReset === null ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_ORDER.map((sid) => (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => setConfirmReset(sid)}
                    className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-muted hover:border-[var(--bad)] hover:text-[var(--bad)]"
                  >
                    {SUBJECTS[sid].shortName}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setConfirmReset('all')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-[var(--bad)] hover:bg-[var(--bad-soft)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Всё
                </button>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  className="rounded-lg border border-line bg-surface px-4 py-1.5 text-sm font-semibold text-ink hover:bg-subtle"
                >
                  Закрыть
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--bad-soft)] p-2.5">
              <span className="text-xs font-semibold text-[var(--bad)]">
                {confirmReset === 'all'
                  ? 'Очистить вообще весь прогресс?'
                  : `Сбросить прогресс по предмету «${SUBJECTS[confirmReset].shortName}»?`}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirmReset === 'all') {
                      onReplace(createEmptyProgress());
                      setStatus({ kind: 'ok', text: 'Весь прогресс очищен.' });
                    } else {
                      onReplace(resetSubjectProgress(progress, confirmReset));
                      setStatus({ kind: 'ok', text: `Прогресс по предмету «${SUBJECTS[confirmReset].shortName}» сброшен.` });
                    }
                    setConfirmReset(null);
                  }}
                  className="rounded-md bg-[var(--bad)] px-3 py-1 text-xs font-semibold text-white"
                >
                  Подтвердить
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(null)}
                  className="rounded-md border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
