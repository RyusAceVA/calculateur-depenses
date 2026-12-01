import type { ExpenseList } from './types';

const STORAGE_KEY = 'm3e-calculateur-depenses-v1';

export interface AppStorageState {
  readonly lists: readonly ExpenseList[];
  readonly activeListId: string;
}

export function createEmptyState(): AppStorageState {
  const now = Date.now();
  const initialList: ExpenseList = {
    id: `list-${now.toString(36)}`,
    name: 'Ma liste de dépenses',
    items: [],
    createdAt: now,
  };

  return {
    lists: [initialList],
    activeListId: initialList.id,
  };
}

export function loadStorageState(): AppStorageState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<AppStorageState>;
    if (!Array.isArray(parsed.lists) || parsed.lists.length === 0) {
      return createEmptyState();
    }
    const activeListId =
      typeof parsed.activeListId === 'string' &&
      parsed.lists.some((l) => l.id === parsed.activeListId)
        ? parsed.activeListId
        : parsed.lists[0].id;
    return {
      lists: parsed.lists,
      activeListId,
    };
  } catch {
    return createEmptyState();
  }
}

export function saveStorageState(state: AppStorageState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearStorageState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
