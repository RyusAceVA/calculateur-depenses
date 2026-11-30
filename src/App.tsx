import React, { useEffect, useMemo, useState } from 'react';
import {
  Moon,
  PieChart,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ReadableContent, ResponsiveGrid } from '@expressive-kit/adaptive';
import {
  AdaptiveNavigationScaffold,
  Card,
  Chip,
  Dialog,
  ExpressiveCtaButton,
  ExpressiveStateView,
  Fab,
  IconButton,
  SearchField,
  Select,
  TonalIconBadge,
  TopAppBar,
  WavyProgress,
  useSnackbar,
  type NavDestination,
} from '@expressive-kit/components';
import { useExpressiveTheme } from '@expressive-kit/theme';
import { CategoryIcon } from './components/CategoryIcon';
import { ExpenseItemCard } from './components/ExpenseItemCard';
import { ItemFormSheet } from './components/ItemFormSheet';
import { SettingsAndListsView } from './components/SettingsAndListsView';
import { SummaryView } from './components/SummaryView';
import { createStarterState, loadStorageState, saveStorageState, type AppStorageState } from './storage';
import { CATEGORIES, type ExpenseCategory, type ExpenseItem, type ExpenseList, type SortMode } from './types';
import {
  createId,
  formatCurrency,
  formatNumber,
  getItemTotalPrice,
  getItemTotalQuantity,
  getListTotals,
} from './utils';

type TabId = 'depenses' | 'recap' | 'listes';

export function App() {
  const { isLight, scheme, setMode } = useExpressiveTheme();
  const { showSnackbar } = useSnackbar();

  const [state, setState] = useState<AppStorageState>(() => loadStorageState());
  const [activeTab, setActiveTab] = useState<TabId>('depenses');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseItem | null>(null);
  const [previewItem, setPreviewItem] = useState<ExpenseItem | null>(null);

  useEffect(() => {
    const ok = saveStorageState(state);
    if (!ok) {
      showSnackbar({
        message: 'Mémoire locale presque pleine — essaie de retirer quelques anciennes photos.',
      });
    }
  }, [state, showSnackbar]);

  const activeList: ExpenseList = useMemo(
    () => state.lists.find((l) => l.id === state.activeListId) ?? state.lists[0],
    [state],
  );

  const totals = useMemo(() => getListTotals(activeList.items), [activeList.items]);
  const photoCount = useMemo(
    () => activeList.items.filter((i) => Boolean(i.imageUrl)).length,
    [activeList.items],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = activeList.items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.note?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortMode) {
        case 'totalDesc':
          return getItemTotalPrice(b) - getItemTotalPrice(a);
        case 'totalAsc':
          return getItemTotalPrice(a) - getItemTotalPrice(b);
        case 'qtyDesc':
          return getItemTotalQuantity(b) - getItemTotalQuantity(a);
        case 'nameAsc':
          return a.name.localeCompare(b.name, 'fr');
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [activeList.items, search, selectedCategory, sortMode]);

  const updateActiveList = (updater: (list: ExpenseList) => ExpenseList) => {
    setState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => (l.id === prev.activeListId ? updater(l) : l)),
    }));
  };

  const handleSaveItem = (data: Omit<ExpenseItem, 'id' | 'createdAt'>) => {
    if (editingItem) {
      updateActiveList((list) => ({
        ...list,
        items: list.items.map((item) =>
          item.id === editingItem.id ? { ...item, ...data } : item,
        ),
      }));
      showSnackbar({ message: `« ${data.name} » mis à jour !` });
    } else {
      const nextItem: ExpenseItem = {
        ...data,
        id: createId('item'),
        createdAt: Date.now(),
      };
      updateActiveList((list) => ({
        ...list,
        items: [nextItem, ...list.items],
      }));
      showSnackbar({ message: `« ${data.name} » ajouté à la liste !` });
    }
    setEditingItem(null);
  };

  const handleQuantityChange = (id: string, nextQty: number) => {
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) => (item.id === id ? { ...item, quantity: nextQty } : item)),
    }));
  };

  const handleQuickPhotoChange = (id: string, dataUrl: string) => {
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) => (item.id === id ? { ...item, imageUrl: dataUrl } : item)),
    }));
    showSnackbar({ message: 'Photo d’illustration enregistrée !' });
  };

  const handleDeleteItem = (target: ExpenseItem) => {
    const previousItems = activeList.items;
    updateActiveList((list) => ({
      ...list,
      items: list.items.filter((i) => i.id !== target.id),
    }));
    showSnackbar({
      message: `« ${target.name} » supprimé`,
      actionLabel: 'Annuler',
      onAction: () => {
        updateActiveList((list) => ({
          ...list,
          items: previousItems,
        }));
      },
    });
  };

  const handleCreateList = (name: string, budget?: number) => {
    const newList: ExpenseList = {
      id: createId('list'),
      name,
      budget,
      items: [],
      createdAt: Date.now(),
    };
    setState((prev) => ({
      lists: [newList, ...prev.lists],
      activeListId: newList.id,
    }));
    setSelectedCategory('all');
    setSearch('');
  };

  const handleUpdateBudget = (listId: string, budget?: number) => {
    setState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => (l.id === listId ? { ...l, budget } : l)),
    }));
  };

  const handleDeleteList = (listId: string) => {
    setState((prev) => {
      if (prev.lists.length <= 1) return prev;
      const remaining = prev.lists.filter((l) => l.id !== listId);
      return {
        lists: remaining,
        activeListId: prev.activeListId === listId ? remaining[0].id : prev.activeListId,
      };
    });
    showSnackbar({ message: 'Liste supprimée.' });
  };

  const handleLoadStarterDemo = () => {
    const demo = createStarterState().lists[0];
    const cloned: ExpenseList = {
      ...demo,
      id: createId('list'),
      name: `${demo.name} (exemple)`,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      lists: [cloned, ...prev.lists],
      activeListId: cloned.id,
    }));
    setActiveTab('depenses');
    showSnackbar({ message: 'Liste d’exemple chargée !' });
  };

  const destinations: readonly NavDestination[] = useMemo(
    () => [
      {
        id: 'depenses',
        label: 'Dépenses',
        icon: <ShoppingBag size={20} />,
        shape: 'cookie9',
        badgeCount: activeList.items.length || undefined,
      },
      {
        id: 'recap',
        label: 'Récapitulatif',
        icon: <PieChart size={20} />,
        shape: 'clover4',
      },
      {
        id: 'listes',
        label: 'Listes & Thème',
        icon: <SlidersHorizontal size={20} />,
        shape: 'sunny',
      },
    ],
    [activeList.items.length],
  );

  const budgetRatio =
    activeList.budget && activeList.budget > 0
      ? Math.min(1, totals.totalPrice / activeList.budget)
      : 0;
  const budgetRemaining =
    activeList.budget && activeList.budget > 0 ? activeList.budget - totals.totalPrice : null;

  const brandHeader = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 6px' }}>
      <TonalIconBadge
        icon={<Sparkles size={20} />}
        accentColor={scheme.primary}
        size={42}
        shape="cookie9"
      />
      <div>
        <div style={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.1 }}>Mes Dépenses</div>
        <div style={{ fontSize: '0.76rem', color: 'var(--ek-color-on-surface-variant)' }}>
          Calculateur M3E
        </div>
      </div>
    </div>
  );

  return (
    <AdaptiveNavigationScaffold
      destinations={destinations}
      selectedId={activeTab}
      onSelect={(id) => setActiveTab(id as TabId)}
      dockStyle="shapes"
      header={brandHeader}
      railHeader={
        <TonalIconBadge
          icon={<Sparkles size={20} />}
          accentColor={scheme.primary}
          size={42}
          shape="cookie9"
        />
      }
    >
      <TopAppBar
        title={activeList.name}
        subtitle="Calculateur de dépenses visuel — zéro formule, tout est automatique"
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <IconButton
              variant="tonal"
              size="md"
              label={isLight ? 'Passer en mode sombre' : 'Passer en mode clair'}
              onClick={(e) => setMode(isLight ? 'dark' : 'light', e)}
            >
              {isLight ? <Moon size={18} /> : <Sun size={18} />}
            </IconButton>
          </div>
        }
      />

      <ReadableContent maxWidth={1120}>
        <div className="app-page">
          {activeTab === 'depenses' ? (
            <>
              {/* Hero Total Card */}
              <Card variant="hero" padding={22} className="hero-summary">
                <div className="hero-top-row">
                  <div>
                    <div
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        opacity: 0.85,
                        letterSpacing: '0.02em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Prix total de la liste
                    </div>
                    <div className="hero-total-amount">{formatCurrency(totals.totalPrice)}</div>
                  </div>

                  <ExpressiveCtaButton
                    icon={<Plus size={18} />}
                    onClick={() => {
                      setEditingItem(null);
                      setFormOpen(true);
                    }}
                  >
                    Ajouter un objet
                  </ExpressiveCtaButton>
                </div>

                <div className="hero-metrics-grid">
                  <div className="hero-metric-pill">
                    <span className="hero-metric-label">Quantité totale</span>
                    <span className="hero-metric-value">
                      {formatNumber(totals.totalQuantity)}{' '}
                      <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                        {totals.totalQuantity > 1 ? 'unités' : 'unité'}
                      </span>
                    </span>
                  </div>
                  <div className="hero-metric-pill">
                    <span className="hero-metric-label">Objets dans la liste</span>
                    <span className="hero-metric-value">{formatNumber(totals.itemCount)}</span>
                  </div>
                  <div className="hero-metric-pill">
                    <span className="hero-metric-label">Photos ajoutées</span>
                    <span className="hero-metric-value">
                      {formatNumber(photoCount)} / {formatNumber(totals.itemCount)}
                    </span>
                  </div>
                </div>

                {activeList.budget && activeList.budget > 0 && budgetRemaining !== null ? (
                  <div className="budget-block">
                    <div className="budget-header">
                      <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                        Budget cible : {formatCurrency(activeList.budget)}
                      </span>
                      <span
                        style={{
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          color:
                            budgetRemaining < 0
                              ? 'var(--ek-color-error)'
                              : 'var(--ek-color-primary)',
                        }}
                      >
                        {budgetRemaining >= 0
                          ? `Il reste ${formatCurrency(budgetRemaining)}`
                          : `Dépassé de ${formatCurrency(Math.abs(budgetRemaining))}`}
                      </span>
                    </div>
                    <WavyProgress
                      variant="linear"
                      value={Math.round(budgetRatio * 100)}
                      height={12}
                      label="Progression du budget"
                    />
                  </div>
                ) : null}
              </Card>

              {/* Search, sort & category filters */}
              <div className="controls-bar">
                <div className="controls-search">
                  <SearchField
                    value={search}
                    onChange={setSearch}
                    placeholder="Rechercher un objet ou une note..."
                    ariaLabel="Rechercher un objet"
                  />
                </div>
                <div style={{ minWidth: 190 }}>
                  <Select
                    label="Trier par"
                    value={sortMode}
                    onChange={(v) => setSortMode(v as SortMode)}
                    options={[
                      { value: 'recent', label: 'Plus récents' },
                      { value: 'totalDesc', label: 'Prix total décroissant' },
                      { value: 'totalAsc', label: 'Prix total croissant' },
                      { value: 'qtyDesc', label: 'Quantité totale' },
                      { value: 'nameAsc', label: 'Nom (A → Z)' },
                    ]}
                  />
                </div>
              </div>

              <div className="category-chips-row" role="group" aria-label="Filtrer par catégorie">
                <Chip
                  label={`Tout (${activeList.items.length})`}
                  selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                />
                {CATEGORIES.map((cat) => {
                  const count = activeList.items.filter((i) => i.category === cat.id).length;
                  if (count === 0 && selectedCategory !== cat.id) return null;
                  return (
                    <Chip
                      key={cat.id}
                      label={`${cat.label} (${count})`}
                      selected={selectedCategory === cat.id}
                      icon={<CategoryIcon category={cat.id} size={15} />}
                      onClick={() =>
                        setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                      }
                    />
                  );
                })}
              </div>

              {/* Expense items grid */}
              {filteredItems.length > 0 ? (
                <ResponsiveGrid
                  columns={{ compact: 1, medium: 2, expanded: 2, large: 3 }}
                  gap={16}
                >
                  {filteredItems.map((item) => (
                    <ExpenseItemCard
                      key={item.id}
                      item={item}
                      onQuantityChange={handleQuantityChange}
                      onQuickPhotoChange={handleQuickPhotoChange}
                      onEdit={(target) => {
                        setEditingItem(target);
                        setFormOpen(true);
                      }}
                      onDelete={handleDeleteItem}
                      onPreviewImage={(target) => setPreviewItem(target)}
                    />
                  ))}
                </ResponsiveGrid>
              ) : (
                <ExpressiveStateView
                  icon={<ShoppingBag size={32} />}
                  title={
                    activeList.items.length === 0
                      ? 'Ta liste est encore vide'
                      : 'Aucun objet ne correspond'
                  }
                  description={
                    activeList.items.length === 0
                      ? 'Ajoute ton premier objet avec son prix, sa quantité et une photo : tout se calcule tout seul !'
                      : 'Essaie de modifier ta recherche ou de réinitialiser le filtre de catégorie.'
                  }
                  actionLabel={
                    activeList.items.length === 0 ? 'Ajouter mon premier objet' : 'Tout afficher'
                  }
                  onAction={() => {
                    if (activeList.items.length === 0) {
                      setEditingItem(null);
                      setFormOpen(true);
                    } else {
                      setSearch('');
                      setSelectedCategory('all');
                    }
                  }}
                />
              )}
            </>
          ) : null}

          {activeTab === 'recap' ? (
            <SummaryView
              list={activeList}
              onAddFirstItem={() => {
                setActiveTab('depenses');
                setEditingItem(null);
                setFormOpen(true);
              }}
            />
          ) : null}

          {activeTab === 'listes' ? (
            <SettingsAndListsView
              lists={state.lists}
              activeListId={state.activeListId}
              onSelectList={(id) => {
                setState((prev) => ({ ...prev, activeListId: id }));
                setSelectedCategory('all');
                setSearch('');
              }}
              onCreateList={handleCreateList}
              onUpdateBudget={handleUpdateBudget}
              onDeleteList={handleDeleteList}
              onLoadStarterDemo={handleLoadStarterDemo}
            />
          ) : null}
        </div>
      </ReadableContent>

      {/* Extended FAB on expenses view */}
      {activeTab === 'depenses' ? (
        <div className="fab-container">
          <Fab
            icon={<Plus size={20} />}
            label="Ajouter"
            extended
            tone="primary"
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
          />
        </div>
      ) : null}

      {/* Add / Edit Item Form Sheet */}
      <ItemFormSheet
        open={formOpen}
        editingItem={editingItem}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />

      {/* Full-size Photo Lightbox */}
      <Dialog
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.name ?? ''}
        description={
          previewItem
            ? `${formatCurrency(previewItem.unitPrice)} × ${formatNumber(previewItem.quantity)} = ${formatCurrency(getItemTotalPrice(previewItem))}`
            : undefined
        }
      >
        {previewItem?.imageUrl ? (
          <img src={previewItem.imageUrl} alt={previewItem.name} className="lightbox-img" />
        ) : null}
      </Dialog>
    </AdaptiveNavigationScaffold>
  );
}
