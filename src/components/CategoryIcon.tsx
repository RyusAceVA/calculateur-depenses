import React from 'react';
import {
  Gift,
  Heart,
  Home,
  Package,
  Plane,
  Shirt,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';
import type { ExpenseCategory } from '../types';

export function CategoryIcon({
  category,
  size = 20,
}: {
  category: ExpenseCategory;
  size?: number;
}) {
  switch (category) {
    case 'maison':
      return <Home size={size} />;
    case 'courses':
      return <ShoppingBasket size={size} />;
    case 'mode':
      return <Shirt size={size} />;
    case 'beaute':
      return <Heart size={size} />;
    case 'loisirs':
      return <Sparkles size={size} />;
    case 'voyage':
      return <Plane size={size} />;
    case 'cadeaux':
      return <Gift size={size} />;
    default:
      return <Package size={size} />;
  }
}
