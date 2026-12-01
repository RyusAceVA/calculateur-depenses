import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FolderKanban,
  Moon,
  Palette,
  PieChart,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sun,
} from 'lucide-react';
import { ReadableContent, ResponsiveGrid } from '@expressive-kit/adaptive';
import {
  Button,
  Card,
  Chip,
  Dialog,
  ExpressiveCtaButton,
  ExpressiveStateView,
  Fab,
  IconButton,
  SearchField,
  Select,
  TopAppBar,
  WavyProgress,
  useSnackbar,
  type NavDestination,
} from '@expressive-kit/components';
import { StaggeredReveal, useExpressiveMotion } from '@expressive-kit/motion';
import { useExpressiveTheme } from '@expressive-kit/theme';
import { AppearanceView } from './components/AppearanceView';
import { ArcSidebarShell } from './components/ArcSidebarShell';
import { CategoryIcon } from './components/CategoryIcon';
import { ExpenseItemCard } from './components/ExpenseItemCard';
import { GeneralSettingsView } from './components/GeneralSettingsView';
import { ImageCropDialog } from './components/ImageCropDialog';
import { ItemFormSheet } from './components/ItemFormSheet';
import { ListsView } from './components/ListsView';
import { SummaryView } from './components/SummaryView';
import {
  clearStorageState,
  createEmptyState,
  loadStorageState,
  saveStorageState,
  type AppStorageState,
} from './storage';
import { CATEGORIES, type ExpenseCategory, type ExpenseItem, type ExpenseList, type SortMode } from './types';
import {
  createId,
  formatCurrency,
  formatNumber,
  getItemTotalPrice,
  getItemTotalQuantity,
  getListTotals,
} from './utils';

type TabId = 'depenses' | 'recap' | 'listes' | 'apparence' | 'parametres';

export function App() {
  const { isLight, setMode } = useExpressiveTheme();
  const motionCfg = useExpressiveMotion();
  const { showSnackbar } = useSnackbar();

  const [state, setState] = useState<AppStorageState>(() => loadStorageState());
  const [activeTab, setActiveTab] = useState<TabId>('depenses');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseItem | null>(null);
  const [previewItem, setPreviewItem] = useState<ExpenseItem | null>(null);
  const [quickCropTarget, setQuickCropTarget] = useState<{ itemId: string; src: string } | null>(null);
  const [quickResetOpen, setQuickResetOpen] = useState(false);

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

  const handleQuickPhotoConfirm = (croppedDataUrl: string) => {
    if (!quickCropTarget) return;
    const { itemId } = quickCropTarget;
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) =>
        item.id === itemId ? { ...item, imageUrl: croppedDataUrl } : item,
      ),
    }));
    setQuickCropTarget(null);
    showSnackbar({ message: 'Photo recadrée et enregistrée !' });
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

  const handleRenameList = (listId: string, name: string) => {
    setState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => (l.id === listId ? { ...l, name } : l)),
    }));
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

  const handleGlobalReset = () => {
    clearStorageState();
    const clean = createEmptyState();
    setState(clean);
    setSearch('');
    setSelectedCategory('all');
    setSortMode('recent');
    setActiveTab('depenses');
  };

  const primaryDestinations: readonly NavDestination[] = useMemo(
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
        label: 'Listes',
        icon: <FolderKanban size={20} />,
        shape: 'squircle',
        badgeCount: state.lists.length > 1 ? state.lists.length : undefined,
      },
    ],
    [activeList.items.length, state.lists.length],
  );

  const secondaryDestinations: readonly NavDestination[] = useMemo(
    () => [
      {
        id: 'apparence',
        label: 'Apparence',
        icon: <Palette size={20} />,
        shape: 'flower',
      },
      {
        id: 'parametres',
        label: 'Paramètres',
        icon: <Settings size={20} />,
        shape: 'sunny',
      },
    ],
    [],
  );

  const budgetRatio =
    activeList.budget && activeList.budget > 0
      ? Math.min(1, totals.totalPrice / activeList.budget)
      : 0;
  const budgetRemaining =
    activeList.budget && activeList.budget > 0 ? activeList.budget - totals.totalPrice : null;

  const pageSubtitle =
    activeTab === 'depenses'
      ? 'Calculateur de dépenses visuel — zéro formule, tout est automatique'
      : activeTab === 'recap'
        ? 'Vue synthétique et export de ta liste'
        : activeTab === 'listes'
          ? 'Gère tes différentes listes et budgets'
          : activeTab === 'apparence'
            ? 'Personnalisation Material 3 Expressive'
            : 'Sauvegarde locale et réinitialisation';

  return (
    <ArcSidebarShell
      primaryDestinations={primaryDestinations}
      secondaryDestinations={secondaryDestinations}
      selectedId={activeTab}
      onSelect={(id) => setActiveTab(id as TabId)}
    >
      <TopAppBar
        title={activeList.name}
        subtitle={pageSubtitle}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <IconButton
              variant="standard"
              size="md"
              label="Reset global (tout effacer)"
              title="Reset global (tout effacer)"
              onClick={() => setQuickResetOpen(true)}
            >
              <RotateCcw size={18} />
            </IconButton>
            <IconButton
              variant="tonal"
              size="md"
              label={isLight ? 'Passer en mode sombre' : 'Passer en mode clair'}
              title={isLight ? 'Mode sombre' : 'Mode clair'}
              onClick={(e) => setMode(isLight ? 'dark' : 'light', e)}
            >
              {isLight ? <Moon size={18} /> : <Sun size={18} />}
            </IconButton>
          </div>
        }
      />

      <ReadableContent maxWidth={1120}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="app-page"
            initial={motionCfg.isCalm ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={motionCfg.isCalm ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.992 }}
            transition={motionCfg.getTransition('fastSpatial')}
          >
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
                      <motion.div
                        key={totals.totalPrice}
                        initial={motionCfg.isCalm ? false : { scale: 1.05, opacity: 0.8 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={motionCfg.getTransition('fastSpatial')}
                        className="hero-total-amount"
                      >
                        {formatCurrency(totals.totalPrice)}
                      </motion.div>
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

              {/* Search, sort & category filters (only shown when list has items) */}
              {activeList.items.length > 0 ? (
                <>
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
                </>
              ) : null}

              {/* Expense items grid */}
              {filteredItems.length > 0 ? (
                <ResponsiveGrid
                  columns={{ compact: 1, medium: 2, expanded: 2, large: 3 }}
                  gap={16}
                >
                  {filteredItems.map((item, idx) => (
                    <StaggeredReveal key={item.id} index={idx} staggerDelayMs={38} travelDistancePx={14}>
                      <ExpenseItemCard
                        item={item}
                        onQuantityChange={handleQuantityChange}
                        onQuickPhotoPick={(itemId, rawDataUrl) =>
                          setQuickCropTarget({ itemId, src: rawDataUrl })
                        }
                        onEdit={(target) => {
                          setEditingItem(target);
                          setFormOpen(true);
                        }}
                        onDelete={handleDeleteItem}
                        onPreviewImage={(target) => setPreviewItem(target)}
                      />
                    </StaggeredReveal>
                  ))}
                </ResponsiveGrid>
              ) : (
                <ExpressiveStateView
                  icon={<ShoppingBag size={32} />}
                  title={
                    activeList.items.length === 0
                      ? 'Ta liste est prête !'
                      : 'Aucun objet ne correspond'
                  }
                  description={
                    activeList.items.length === 0
                      ? 'Ajoute ton premier objet avec son prix, sa quantité et une photo : tout se calcule tout seul.'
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
            <ListsView
              lists={state.lists}
              activeListId={state.activeListId}
              onSelectList={(id) => {
                setState((prev) => ({ ...prev, activeListId: id }));
                setSelectedCategory('all');
                setSearch('');
              }}
              onCreateList={handleCreateList}
              onRenameList={handleRenameList}
              onUpdateBudget={handleUpdateBudget}
              onDeleteList={handleDeleteList}
            />
          ) : null}

          {activeTab === 'apparence' ? <AppearanceView /> : null}

          {activeTab === 'parametres' ? (
            <GeneralSettingsView
              lists={state.lists}
              activeList={activeList}
              onGlobalReset={handleGlobalReset}
            />
          ) : null}
          </motion.div>
        </AnimatePresence>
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

      {/* Quick Card Photo Cropper */}
      <ImageCropDialog
        open={Boolean(quickCropTarget)}
        imageSrc={quickCropTarget?.src ?? null}
        onCancel={() => setQuickCropTarget(null)}
        onConfirm={handleQuickPhotoConfirm}
      />

      {/* Quick Global Reset Confirmation Dialog */}
      <Dialog
        open={quickResetOpen}
        onClose={() => setQuickResetOpen(false)}
        title="Reset global ?"
        description="Toutes tes listes, tes objets et tes photos enregistrées seront effacés pour repartir à zéro."
        actions={
          <>
            <Button variant="text" onClick={() => setQuickResetOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="filled"
              leadingIcon={<RotateCcw size={16} />}
              onClick={() => {
                handleGlobalReset();
                setQuickResetOpen(false);
                showSnackbar({ message: 'Application entièrement réinitialisée.' });
              }}
              style={{
                backgroundColor: 'var(--ek-color-error)',
                color: 'var(--ek-color-on-error)',
              }}
            >
              Oui, tout effacer
            </Button>
          </>
        }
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
    </ArcSidebarShell>
  );
}
