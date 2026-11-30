import React, { useState } from 'react';
import { Check, FolderPlus, Moon, Palette, Sparkles, Sun, Sunset, Trash2, Zap } from 'lucide-react';
import type { CuratedPaletteId, ExpressiveColorMode, ExpressiveContrastLevel } from '@expressive-kit/color';
import { useExpressiveTheme } from '@expressive-kit/theme';
import {
  Button,
  Card,
  ExpressiveSectionHeader,
  IconButton,
  SegmentedControl,
  SegmentedListCard,
  TextField,
  useSnackbar,
} from '@expressive-kit/components';
import type { ExpenseList } from '../types';
import { formatCurrency, formatNumber, getListTotals, parseFrenchNumber } from '../utils';

interface SettingsAndListsViewProps {
  lists: readonly ExpenseList[];
  activeListId: string;
  onSelectList: (id: string) => void;
  onCreateList: (name: string, budget?: number) => void;
  onUpdateBudget: (listId: string, budget?: number) => void;
  onDeleteList: (listId: string) => void;
  onLoadStarterDemo: () => void;
}

const PALETTE_OPTIONS: readonly { id: CuratedPaletteId; label: string; dotColor: string }[] = [
  { id: 'orchid', label: 'Orchidée', dotColor: 'oklch(0.62 0.2 330)' },
  { id: 'terracotta', label: 'Terracotta', dotColor: 'oklch(0.62 0.16 42)' },
  { id: 'cobalt', label: 'Cobalt', dotColor: 'oklch(0.56 0.2 262)' },
  { id: 'ocean', label: 'Océan', dotColor: 'oklch(0.58 0.14 215)' },
  { id: 'forest', label: 'Forêt', dotColor: 'oklch(0.56 0.15 150)' },
  { id: 'slate', label: 'Ardoise', dotColor: 'oklch(0.54 0.05 250)' },
];

export function SettingsAndListsView({
  lists,
  activeListId,
  onSelectList,
  onCreateList,
  onUpdateBudget,
  onDeleteList,
  onLoadStarterDemo,
}: SettingsAndListsViewProps) {
  const { mode, paletteId, contrast, setMode, setPaletteId, setContrast } = useExpressiveTheme();
  const { showSnackbar } = useSnackbar();

  const [newListName, setNewListName] = useState('');
  const [newListBudget, setNewListBudget] = useState('');

  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];
  const [budgetEdit, setBudgetEdit] = useState(
    activeList?.budget ? String(activeList.budget).replace('.', ',') : '',
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const parsedBudget = parseFrenchNumber(newListBudget);
    onCreateList(trimmed, parsedBudget > 0 ? parsedBudget : undefined);
    setNewListName('');
    setNewListBudget('');
    showSnackbar({ message: `Liste « ${trimmed} » créée !` });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Section 1: Expense Lists */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <ExpressiveSectionHeader
          title="Mes listes de dépenses"
          subtitle="Sépare tes projets (vacances, courses, déco, cadeaux…) en un clic."
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {lists.map((list, index) => {
            const totals = getListTotals(list.items);
            const isSelected = list.id === activeListId;
            return (
              <SegmentedListCard
                key={list.id}
                index={index}
                count={lists.length}
                selected={isSelected}
                onClick={() => {
                  onSelectList(list.id);
                  setBudgetEdit(list.budget ? String(list.budget).replace('.', ',') : '');
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    width: '100%',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                      {list.name}
                      {isSelected ? <Check size={16} /> : null}
                    </div>
                    <div style={{ fontSize: '0.82rem', opacity: 0.8 }}>
                      {formatNumber(totals.itemCount)} {totals.itemCount > 1 ? 'objets' : 'objet'} •{' '}
                      {formatNumber(totals.totalQuantity)} unités •{' '}
                      <strong>{formatCurrency(totals.totalPrice)}</strong>
                    </div>
                  </div>
                  {lists.length > 1 ? (
                    <IconButton
                      variant="standard"
                      size="sm"
                      label={`Supprimer la liste ${list.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteList(list.id);
                      }}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  ) : null}
                </div>
              </SegmentedListCard>
            );
          })}
        </div>

        {/* Budget for active list */}
        {activeList ? (
          <Card variant="filled" padding={16}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>
              Budget cible pour « {activeList.name} »
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
              <div style={{ flex: '1 1 200px' }}>
                <TextField
                  label="Budget maximum (€, optionnel)"
                  placeholder="Ex : 250"
                  inputMode="decimal"
                  value={budgetEdit}
                  onChange={(e) => setBudgetEdit(e.target.value)}
                />
              </div>
              <Button
                variant="tonal"
                onClick={() => {
                  const parsed = parseFrenchNumber(budgetEdit);
                  onUpdateBudget(activeList.id, parsed > 0 ? parsed : undefined);
                  showSnackbar({
                    message: parsed > 0 ? `Budget défini à ${formatCurrency(parsed)}` : 'Budget retiré',
                  });
                }}
              >
                Enregistrer le budget
              </Button>
            </div>
          </Card>
        ) : null}

        {/* Create new list */}
        <Card variant="filled" padding={16}>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FolderPlus size={18} /> Créer une nouvelle liste
            </div>
            <div className="form-grid-2">
              <TextField
                label="Nom de la liste"
                placeholder="Ex : Vacances d'été, Courses..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
              />
              <TextField
                label="Budget cible (€, optionnel)"
                placeholder="Ex : 300"
                inputMode="decimal"
                value={newListBudget}
                onChange={(e) => setNewListBudget(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <Button
                type="button"
                variant="text"
                size="sm"
                leadingIcon={<Sparkles size={15} />}
                onClick={onLoadStarterDemo}
              >
                Charger une liste d’exemple
              </Button>
              <Button type="submit" variant="filled" disabled={!newListName.trim()}>
                Créer la liste
              </Button>
            </div>
          </form>
        </Card>
      </section>

      {/* Section 2: Material 3 Expressive Theme */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <ExpressiveSectionHeader
          title="Apparence Material 3 Expressive"
          subtitle="Personnalise l’ambiance avec le kit design M3E (transitions circulaires incluses)."
        />

        <Card variant="filled" padding={18} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Mode d’affichage</span>
            <SegmentedControl<ExpressiveColorMode>
              ariaLabel="Mode d'affichage"
              value={mode === 'system' ? 'light' : mode}
              onChange={(next, event) => setMode(next, event)}
              options={[
                { value: 'light', label: 'Clair', icon: <Sun size={15} /> },
                { value: 'dark', label: 'Sombre', icon: <Moon size={15} /> },
                { value: 'dusk', label: 'Crépuscule', icon: <Sunset size={15} /> },
                { value: 'oled', label: 'OLED', icon: <Zap size={15} /> },
              ]}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Palette size={16} /> Palette de couleurs
            </span>
            <div className="palette-swatch-grid">
              {PALETTE_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="palette-swatch-btn"
                  data-selected={paletteId === p.id}
                  onClick={(e) => setPaletteId(p.id, e)}
                >
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 999,
                      backgroundColor: p.dotColor,
                      flexShrink: 0,
                    }}
                  />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Contraste (Accessibilité WCAG)</span>
            <SegmentedControl<ExpressiveContrastLevel>
              ariaLabel="Niveau de contraste"
              value={contrast}
              onChange={(next) => setContrast(next)}
              options={[
                { value: 'standard', label: 'Standard' },
                { value: 'medium', label: 'Moyen' },
                { value: 'high', label: 'Élevé' },
              ]}
            />
          </div>
        </Card>
      </section>
    </div>
  );
}
