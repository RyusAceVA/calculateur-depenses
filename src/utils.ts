import type { ExpenseItem, ExpenseList } from './types';

const currencyFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return currencyFormatter.format(safe);
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return numberFormatter.format(safe);
}

/** Parses numbers typed with either French comma (12,50) or dot (12.50). */
export function parseFrenchNumber(raw: string): number {
  const cleaned = raw.replace(/\s+/g, '').replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function getItemTotalQuantity(item: ExpenseItem): number {
  const pack = Math.max(1, Math.round(item.unitsPerPack || 1));
  return Math.max(0, item.quantity) * pack;
}

export function getItemTotalPrice(item: ExpenseItem): number {
  return Math.max(0, item.unitPrice) * Math.max(0, item.quantity);
}

export function getListTotals(items: readonly ExpenseItem[]) {
  let totalPrice = 0;
  let totalQuantity = 0;
  let totalPacks = 0;

  for (const item of items) {
    totalPrice += getItemTotalPrice(item);
    totalQuantity += getItemTotalQuantity(item);
    totalPacks += Math.max(0, item.quantity);
  }

  return {
    totalPrice,
    totalQuantity,
    totalPacks,
    itemCount: items.length,
  };
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL
 * so photos persist smoothly in localStorage without hitting storage limits.
 */
export function compressImageFile(file: File, maxDimension = 720, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Le fichier sélectionné n’est pas une image valide.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(String(reader.result));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function buildShareableSummary(list: ExpenseList): string {
  const { totalPrice, totalQuantity, itemCount } = getListTotals(list.items);
  const lines: string[] = [
    `📋 ${list.name}`,
    `────────────────────`,
  ];

  for (const item of list.items) {
    const totalQty = getItemTotalQuantity(item);
    const totalItem = getItemTotalPrice(item);
    const packSuffix =
      item.unitsPerPack > 1 ? ` (${item.quantity} × ${item.unitsPerPack} = ${totalQty} unités)` : ` (×${totalQty})`;
    lines.push(
      `• ${item.name}${packSuffix} — ${formatCurrency(item.unitPrice)}/u → ${formatCurrency(totalItem)}`,
    );
  }

  lines.push(`────────────────────`);
  lines.push(`Objets : ${itemCount} | Quantité totale : ${formatNumber(totalQuantity)}`);
  lines.push(`💰 TOTAL : ${formatCurrency(totalPrice)}`);
  if (list.budget && list.budget > 0) {
    const remaining = list.budget - totalPrice;
    lines.push(
      remaining >= 0
        ? `🎯 Budget : ${formatCurrency(list.budget)} (reste ${formatCurrency(remaining)})`
        : `⚠️ Budget dépassé de ${formatCurrency(Math.abs(remaining))}`,
    );
  }
  return lines.join('\n');
}

export function exportListToCsv(list: ExpenseList): void {
  const header = [
    'Objet',
    'Catégorie',
    'Prix unitaire (€)',
    'Quantité',
    'Unités par lot',
    'Quantité totale',
    'Prix total (€)',
    'Note',
  ];

  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = list.items.map((item) => [
    item.name,
    item.category,
    item.unitPrice.toFixed(2).replace('.', ','),
    item.quantity,
    item.unitsPerPack,
    getItemTotalQuantity(item),
    getItemTotalPrice(item).toFixed(2).replace('.', ','),
    item.note ?? '',
  ]);

  const { totalPrice, totalQuantity } = getListTotals(list.items);
  rows.push([
    'TOTAL',
    '',
    '',
    '',
    '',
    totalQuantity,
    totalPrice.toFixed(2).replace('.', ','),
    '',
  ]);

  const csvContent =
    '\uFEFF' + [header, ...rows].map((row) => row.map(escapeCsv).join(';')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${list.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'depenses'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
