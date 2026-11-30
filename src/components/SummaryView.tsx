import React, { useMemo } from 'react';
import { Copy, Download, PackageOpen } from 'lucide-react';
import { ResponsiveGrid } from '@expressive-kit/adaptive';
import {
  Button,
  Card,
  DataTable,
  ExpressiveSectionHeader,
  ExpressiveStateView,
  TonalIconBadge,
  WavyProgress,
  useSnackbar,
  type DataTableColumn,
} from '@expressive-kit/components';
import { useExpressiveTheme } from '@expressive-kit/theme';
import { CATEGORIES, type ExpenseList } from '../types';
import {
  buildShareableSummary,
  exportListToCsv,
  formatCurrency,
  formatNumber,
  getItemTotalPrice,
  getItemTotalQuantity,
  getListTotals,
} from '../utils';
import { CategoryIcon } from './CategoryIcon';

interface SummaryRow {
  readonly id: string;
  readonly name: string;
  readonly categoryLabel: string;
  readonly unitPrice: number;
  readonly quantity: number;
  readonly unitsPerPack: number;
  readonly totalQuantity: number;
  readonly totalPrice: number;
  readonly imageUrl?: string;
  readonly category: ExpenseList['items'][number]['category'];
}

export function SummaryView({
  list,
  onAddFirstItem,
}: {
  list: ExpenseList;
  onAddFirstItem: () => void;
}) {
  const { scheme } = useExpressiveTheme();
  const { showSnackbar } = useSnackbar();
  const totals = useMemo(() => getListTotals(list.items), [list.items]);

  const rows: SummaryRow[] = useMemo(
    () =>
      list.items.map((item) => {
        const meta = CATEGORIES.find((c) => c.id === item.category) ?? CATEGORIES[CATEGORIES.length - 1];
        return {
          id: item.id,
          name: item.name,
          categoryLabel: meta.label,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          unitsPerPack: item.unitsPerPack,
          totalQuantity: getItemTotalQuantity(item),
          totalPrice: getItemTotalPrice(item),
          imageUrl: item.imageUrl,
          category: item.category,
        };
      }),
    [list.items],
  );

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { id: ExpenseList['items'][number]['category']; label: string; total: number; qty: number }>();
    for (const item of list.items) {
      const meta = CATEGORIES.find((c) => c.id === item.category) ?? CATEGORIES[CATEGORIES.length - 1];
      const existing = map.get(meta.id) ?? { id: meta.id, label: meta.label, total: 0, qty: 0 };
      existing.total += getItemTotalPrice(item);
      existing.qty += getItemTotalQuantity(item);
      map.set(meta.id, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [list.items]);

  const columns: readonly DataTableColumn<SummaryRow>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Objet',
        sortable: true,
        render: (row) => {
          const meta = CATEGORIES.find((c) => c.id === row.category) ?? CATEGORIES[CATEGORIES.length - 1];
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {row.imageUrl ? (
                <img src={row.imageUrl} alt={row.name} className="table-thumb" />
              ) : (
                <TonalIconBadge
                  icon={<CategoryIcon category={row.category} size={18} />}
                  accentColor={scheme[meta.accentRole]}
                  size={40}
                  shape={meta.shape}
                />
              )}
              <div>
                <div style={{ fontWeight: 700 }}>{row.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ek-color-on-surface-variant)' }}>
                  {row.categoryLabel}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        key: 'unitPrice',
        header: 'Prix unitaire',
        sortable: true,
        render: (row) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(row.unitPrice)}</span>,
      },
      {
        key: 'quantity',
        header: 'Quantité',
        sortable: true,
        render: (row) => (
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatNumber(row.quantity)}
            {row.unitsPerPack > 1 ? ` × ${formatNumber(row.unitsPerPack)}` : ''}
          </span>
        ),
      },
      {
        key: 'totalQuantity',
        header: 'Qté totale',
        sortable: true,
        render: (row) => (
          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {formatNumber(row.totalQuantity)}
          </span>
        ),
      },
      {
        key: 'totalPrice',
        header: 'Prix total objet',
        sortable: true,
        render: (row) => (
          <span
            style={{
              fontWeight: 800,
              color: 'var(--ek-color-primary)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatCurrency(row.totalPrice)}
          </span>
        ),
      },
    ],
    [scheme],
  );

  const handleCopySummary = async () => {
    const text = buildShareableSummary(list);
    try {
      await navigator.clipboard.writeText(text);
      showSnackbar({ message: 'Résumé copié ! Tu peux le coller dans un message.' });
    } catch {
      showSnackbar({ message: 'Impossible de copier automatiquement dans ce navigateur.' });
    }
  };

  if (list.items.length === 0) {
    return (
      <ExpressiveStateView
        icon={<PackageOpen size={32} />}
        title="Rien à récapituler pour l’instant"
        description="Ajoute au moins un objet dans ta liste pour voir le tableau automatique et la répartition par catégorie."
        actionLabel="Ajouter un objet"
        onAction={onAddFirstItem}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <ExpressiveSectionHeader
        title={`Récapitulatif — ${list.name}`}
        subtitle="Tous tes totaux sont calculés automatiquement, sans aucune formule."
        trailing={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Button variant="tonal" size="sm" leadingIcon={<Copy size={16} />} onClick={() => void handleCopySummary()}>
              Copier le résumé
            </Button>
            <Button
              variant="outlined"
              size="sm"
              leadingIcon={<Download size={16} />}
              onClick={() => {
                exportListToCsv(list);
                showSnackbar({ message: 'Fichier CSV téléchargé !' });
              }}
            >
              Exporter CSV
            </Button>
          </div>
        }
      />

      {/* KPI cards */}
      <ResponsiveGrid columns={{ compact: 2, medium: 4, expanded: 4, large: 4 }} gap={12}>
        <Card variant="tonal" padding={16}>
          <div className="hero-metric-label">Prix total global</div>
          <div className="hero-metric-value" style={{ fontSize: '1.45rem', color: 'var(--ek-color-primary)' }}>
            {formatCurrency(totals.totalPrice)}
          </div>
        </Card>
        <Card variant="filled" padding={16}>
          <div className="hero-metric-label">Quantité totale</div>
          <div className="hero-metric-value" style={{ fontSize: '1.45rem' }}>
            {formatNumber(totals.totalQuantity)}
          </div>
        </Card>
        <Card variant="filled" padding={16}>
          <div className="hero-metric-label">Objets différents</div>
          <div className="hero-metric-value" style={{ fontSize: '1.45rem' }}>
            {formatNumber(totals.itemCount)}
          </div>
        </Card>
        <Card variant="filled" padding={16}>
          <div className="hero-metric-label">Coût moyen / objet</div>
          <div className="hero-metric-value" style={{ fontSize: '1.45rem' }}>
            {formatCurrency(totals.itemCount > 0 ? totals.totalPrice / totals.itemCount : 0)}
          </div>
        </Card>
      </ResponsiveGrid>

      {/* Category breakdown */}
      <Card variant="filled" padding={18}>
        <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 14 }}>
          Répartition par catégorie
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {categoryBreakdown.map((cat) => {
            const ratio = totals.totalPrice > 0 ? cat.total / totals.totalPrice : 0;
            return (
              <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <CategoryIcon category={cat.id} size={16} />
                    {cat.label}
                    <span style={{ fontSize: '0.8rem', color: 'var(--ek-color-on-surface-variant)' }}>
                      ({formatNumber(cat.qty)} {cat.qty > 1 ? 'unités' : 'unité'})
                    </span>
                  </span>
                  <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrency(cat.total)} ({Math.round(ratio * 100)}%)
                  </span>
                </div>
                <WavyProgress variant="linear" value={Math.round(ratio * 100)} height={10} label={`Part de ${cat.label}`} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Complete visual table */}
      <Card variant="filled" padding={16} style={{ overflowX: 'auto' }}>
        <DataTable
          columns={columns}
          rows={rows}
          caption={`Détail des dépenses pour ${list.name} — Total : ${formatCurrency(totals.totalPrice)}`}
        />
      </Card>
    </div>
  );
}
