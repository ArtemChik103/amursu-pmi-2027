import type { TaskItem } from '../types';

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\u2212/g, '-') // unicode minus
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .replace(/[()]/g, '');
}

export function checkTaskAnswer(task: TaskItem, userInput: string): boolean {
  const raw = userInput.trim();
  if (!raw) return false;

  if (task.kind === 'mcq') {
    return raw === task.answer.trim();
  }

  const normUser = normalizeAnswer(raw);

  // Numeric tolerance check
  if (typeof task.numericAnswer === 'number') {
    const numVal = Number(normUser);
    if (!Number.isNaN(numVal) && Number.isFinite(numVal)) {
      const tol = task.tolerance ?? 1e-2;
      if (Math.abs(numVal - task.numericAnswer) <= tol) return true;
    }
  }

  // Direct string or accept list match
  const candidates = [task.answer, ...(task.accept ?? [])];
  for (const c of candidates) {
    const normCand = normalizeAnswer(c);
    if (normUser === normCand) return true;
    const nu = Number(normUser);
    const nc = Number(normCand);
    if (!Number.isNaN(nu) && !Number.isNaN(nc) && normUser !== '' && normCand !== '') {
      if (Math.abs(nu - nc) <= (task.tolerance ?? 1e-3)) return true;
    }
  }

  return false;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}
