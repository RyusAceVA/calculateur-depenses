import type { ExpenseList } from './types';

const STORAGE_KEY = 'm3e-calculateur-depenses-v1';

export interface AppStorageState {
  readonly lists: readonly ExpenseList[];
  readonly activeListId: string;
}

export function createStarterState(): AppStorageState {
  const now = Date.now();
  const starterList: ExpenseList = {
    id: 'list-starter',
    name: 'Déco & Appartement',
    budget: 250,
    createdAt: now,
    items: [
      {
        id: 'item-bougie',
        name: 'Bougie parfumée vanille & ambre',
        unitPrice: 18.5,
        quantity: 2,
        unitsPerPack: 1,
        category: 'maison',
        note: 'Pour le salon et la chambre',
        createdAt: now - 3000,
      },
      {
        id: 'item-coussin',
        name: 'Housse de coussin en lin',
        unitPrice: 24.9,
        quantity: 3,
        unitsPerPack: 1,
        category: 'maison',
        note: 'Coloris beige sable',
        createdAt: now - 2000,
      },
      {
        id: 'item-verres',
        name: 'Coffret verres à cocktail (lot de 6)',
        unitPrice: 29.0,
        quantity: 2,
        unitsPerPack: 6,
        category: 'courses',
        note: '2 coffrets = 12 verres au total',
        createdAt: now - 1000,
      },
    ],
  };

  return {
    lists: [starterList],
    activeListId: starterList.id,
  };
}

export function loadStorageState(): AppStorageState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStarterState();
    const parsed = JSON.parse(raw) as Partial<AppStorageState>;
    if (!Array.isArray(parsed.lists) || parsed.lists.length === 0) {
      return createStarterState();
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
    return createStarterState();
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
