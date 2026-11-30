import type { ExpressiveShapeName } from '@expressive-kit/shapes';

export type ExpenseCategory =
  | 'maison'
  | 'courses'
  | 'mode'
  | 'beaute'
  | 'loisirs'
  | 'voyage'
  | 'cadeaux'
  | 'autre';

export interface CategoryMeta {
  readonly id: ExpenseCategory;
  readonly label: string;
  readonly shape: ExpressiveShapeName;
  readonly accentRole: 'primary' | 'secondary' | 'tertiary';
}

export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'maison', label: 'Maison & Déco', shape: 'cookie9', accentRole: 'primary' },
  { id: 'courses', label: 'Courses', shape: 'clover4', accentRole: 'tertiary' },
  { id: 'mode', label: 'Mode', shape: 'flower', accentRole: 'secondary' },
  { id: 'beaute', label: 'Beauté & Soin', shape: 'heart', accentRole: 'primary' },
  { id: 'loisirs', label: 'Loisirs', shape: 'sunny', accentRole: 'tertiary' },
  { id: 'voyage', label: 'Voyage', shape: 'softBurst', accentRole: 'secondary' },
  { id: 'cadeaux', label: 'Cadeaux', shape: 'gem', accentRole: 'primary' },
  { id: 'autre', label: 'Autre', shape: 'squircle', accentRole: 'secondary' },
] as const;

export interface ExpenseItem {
  readonly id: string;
  readonly name: string;
  readonly unitPrice: number;
  readonly quantity: number;
  /** Number of individual units per pack/lot (defaults to 1). */
  readonly unitsPerPack: number;
  readonly category: ExpenseCategory;
  readonly imageUrl?: string;
  readonly note?: string;
  readonly createdAt: number;
}

export interface ExpenseList {
  readonly id: string;
  readonly name: string;
  readonly budget?: number;
  readonly items: readonly ExpenseItem[];
  readonly createdAt: number;
}

export type SortMode = 'recent' | 'totalDesc' | 'totalAsc' | 'qtyDesc' | 'nameAsc';
