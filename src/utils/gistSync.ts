import type { ProgressState } from '../types';
import { exportProgressJson, parseImportedProgress } from './storage';

const GIST_CFG_KEY = 'amursu-pmi-2027-gist-config-v1';
const GIST_FILE = 'amursu-pmi-progress.json';

export interface GistSyncConfig {
  token: string;
  gistId: string;
  lastSyncedAt?: number;
}

export function loadGistConfig(): GistSyncConfig {
  try {
    const raw = localStorage.getItem(GIST_CFG_KEY);
    if (!raw) return { token: '', gistId: '' };
    const p = JSON.parse(raw) as Partial<GistSyncConfig>;
    return {
      token: typeof p.token === 'string' ? p.token : '',
      gistId: typeof p.gistId === 'string' ? p.gistId : '',
      lastSyncedAt: typeof p.lastSyncedAt === 'number' ? p.lastSyncedAt : undefined,
    };
  } catch {
    return { token: '', gistId: '' };
  }
}

export function saveGistConfig(cfg: GistSyncConfig): void {
  try {
    localStorage.setItem(GIST_CFG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function clearGistConfig(): void {
  try {
    localStorage.removeItem(GIST_CFG_KEY);
  } catch {
    // ignore
  }
}

export async function pushToGist(state: ProgressState, cfg: GistSyncConfig): Promise<GistSyncConfig> {
  const token = cfg.token.trim();
  if (!token) throw new Error('Введи GitHub Personal Access Token (с правом gist).');

  const body = {
    description: 'AmurSU 01.03.02 PMI 2027 trainer progress backup',
    public: false,
    files: {
      [GIST_FILE]: { content: exportProgressJson(state) },
    },
  };

  const isUpdate = cfg.gistId.trim().length > 0;
  const url = isUpdate
    ? `https://api.github.com/gists/${encodeURIComponent(cfg.gistId.trim())}`
    : 'https://api.github.com/gists';

  const res = await fetch(url, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Ошибка GitHub API (${res.status}): ${errText.slice(0, 140) || 'проверь токен и Gist ID'}`);
  }

  const data = (await res.json()) as { id?: string };
  const next: GistSyncConfig = {
    token,
    gistId: data.id || cfg.gistId.trim(),
    lastSyncedAt: Date.now(),
  };
  saveGistConfig(next);
  return next;
}

export async function pullFromGist(cfg: GistSyncConfig): Promise<{ state: ProgressState; cfg: GistSyncConfig }> {
  const token = cfg.token.trim();
  const gistId = cfg.gistId.trim();
  if (!token || !gistId) throw new Error('Укажи токен и Gist ID для загрузки.');

  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    },
  });
  if (!res.ok) {
    throw new Error(`Не удалось загрузить Gist (${res.status}). Проверь токен и ID.`);
  }
  const data = (await res.json()) as { files?: Record<string, { content?: string }> };
  const content = data.files?.[GIST_FILE]?.content;
  if (!content) {
    throw new Error(`В Gist не найден файл ${GIST_FILE}.`);
  }
  const state = parseImportedProgress(content);
  const nextCfg: GistSyncConfig = { token, gistId, lastSyncedAt: Date.now() };
  saveGistConfig(nextCfg);
  return { state, cfg: nextCfg };
}
