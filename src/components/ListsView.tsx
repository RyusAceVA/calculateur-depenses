import React, { useEffect, useState } from 'react';
import { Check, FolderPlus, Pencil, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  ExpressiveSectionHeader,
  IconButton,
  SegmentedListCard,
  TextField,
  useSnackbar,
} from '@expressive-kit/components';
import type { ExpenseList } from '../types';
import { formatCurrency, formatNumber, getListTotals, parseFrenchNumber } from '../utils';

interface ListsViewProps {
  lists: readonly ExpenseList[];
  activeListId: string;
  onSelectList: (id: string) => void;
  onCreateList: (name: string, budget?: number) => void;
  onRenameList: (listId: string, name: string) => void;
  onUpdateBudget: (listId: string, budget?: number) => void;
  onDeleteList: (listId: string) => void;
}

export function ListsView({
  lists,
  activeListId,
  onSelectList,
  onCreateList,
  onRenameList,
  onUpdateBudget,
  onDeleteList,
}: ListsViewProps) {
  const { showSnackbar } = useSnackbar();

  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];
  const [newListName, setNewListName] = useState('');
  const [newListBudget, setNewListBudget] = useState('');
  const [renameDraft, setRenameDraft] = useState(activeList?.name ?? '');
  const [budgetEdit, setBudgetEdit] = useState(
    activeList?.budget ? String(activeList.budget).replace('.', ',') : '',
  );

  useEffect(() => {
    if (!activeList) return;
    setRenameDraft(activeList.name);
    setBudgetEdit(activeList.budget ? String(activeList.budget).replace('.', ',') : '');
  }, [activeList]);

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <ExpressiveSectionHeader
        title="Gestion des listes"
        subtitle="Organise tes projets séparément (vacances, courses, déco, cadeaux…)."
      />

      {/* Active & saved lists */}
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
              onClick={() => onSelectList(list.id)}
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
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    {list.name}
                    {isSelected ? <Check size={16} /> : null}
                  </div>
                  <div style={{ fontSize: '0.82rem', opacity: 0.82 }}>
                    {formatNumber(totals.itemCount)}{' '}
                    {totals.itemCount > 1 ? 'objets' : 'objet'} •{' '}
                    {formatNumber(totals.totalQuantity)} unités •{' '}
                    <strong>{formatCurrency(totals.totalPrice)}</strong>
                    {list.budget ? ` • Budget ${formatCurrency(list.budget)}` : ''}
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

      {/* Edit active list name & budget */}
      {activeList ? (
        <Card variant="filled" padding={18} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Pencil size={17} /> Paramètres de la liste active
          </div>
          <div className="form-grid-2">
            <TextField
              label="Nom de la liste"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
            />
            <TextField
              label="Budget cible (€, optionnel)"
              placeholder="Ex : 250"
              inputMode="decimal"
              value={budgetEdit}
              onChange={(e) => setBudgetEdit(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button
              variant="tonal"
              onClick={() => {
                const trimmed = renameDraft.trim();
                if (trimmed && trimmed !== activeList.name) {
                  onRenameList(activeList.id, trimmed);
                }
                const parsed = parseFrenchNumber(budgetEdit);
                onUpdateBudget(activeList.id, parsed > 0 ? parsed : undefined);
                showSnackbar({ message: 'Paramètres de la liste enregistrés !' });
              }}
            >
              Enregistrer
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Create new list */}
      <Card variant="filled" padding={18}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FolderPlus size={18} /> Créer une nouvelle liste
          </div>
          <div className="form-grid-2">
            <TextField
              label="Nom de la nouvelle liste"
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
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" variant="filled" disabled={!newListName.trim()}>
              Créer la liste
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
