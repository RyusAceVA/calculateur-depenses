import React, { useMemo, useState } from 'react';
import { AlertTriangle, Copy, Download, HardDrive, RotateCcw } from 'lucide-react';
import { ResponsiveGrid } from '@expressive-kit/adaptive';
import {
  Button,
  Card,
  Dialog,
  ExpressiveSectionHeader,
  useSnackbar,
} from '@expressive-kit/components';
import type { ExpenseList } from '../types';
import { buildShareableSummary, exportListToCsv, formatNumber } from '../utils';

interface GeneralSettingsViewProps {
  lists: readonly ExpenseList[];
  activeList: ExpenseList;
  onGlobalReset: () => void;
}

export function GeneralSettingsView({
  lists,
  activeList,
  onGlobalReset,
}: GeneralSettingsViewProps) {
  const { showSnackbar } = useSnackbar();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const stats = useMemo(() => {
    let totalItems = 0;
    let totalPhotos = 0;
    for (const list of lists) {
      totalItems += list.items.length;
      for (const item of list.items) {
        if (item.imageUrl) totalPhotos += 1;
      }
    }
    return {
      listCount: lists.length,
      totalItems,
      totalPhotos,
    };
  }, [lists]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareableSummary(activeList));
      showSnackbar({ message: 'Résumé de la liste active copié !' });
    } catch {
      showSnackbar({ message: 'Impossible de copier automatiquement dans ce navigateur.' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <ExpressiveSectionHeader
        title="Paramètres"
        subtitle="Sauvegarde locale, export de tes données et réinitialisation globale."
      />

      {/* Local storage summary */}
      <Card variant="filled" padding={18} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <HardDrive size={18} /> Stockage local (dans ce navigateur)
        </div>
        <ResponsiveGrid columns={{ compact: 3, medium: 3, expanded: 3, large: 3 }} gap={10}>
          <div className="hero-metric-pill">
            <span className="hero-metric-label">Listes</span>
            <span className="hero-metric-value">{formatNumber(stats.listCount)}</span>
          </div>
          <div className="hero-metric-pill">
            <span className="hero-metric-label">Objets enregistrés</span>
            <span className="hero-metric-value">{formatNumber(stats.totalItems)}</span>
          </div>
          <div className="hero-metric-pill">
            <span className="hero-metric-label">Photos</span>
            <span className="hero-metric-value">{formatNumber(stats.totalPhotos)}</span>
          </div>
        </ResponsiveGrid>
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ek-color-on-surface-variant)' }}>
          Toutes tes listes et photos restent privées sur ton appareil (aucun compte requis).
        </p>
      </Card>

      {/* Export active list */}
      <Card variant="filled" padding={18} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontWeight: 700 }}>Exporter la liste active (« {activeList.name} »)</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Button variant="tonal" leadingIcon={<Copy size={16} />} onClick={() => void handleCopy()}>
            Copier le résumé texte
          </Button>
          <Button
            variant="outlined"
            leadingIcon={<Download size={16} />}
            onClick={() => {
              exportListToCsv(activeList);
              showSnackbar({ message: 'Fichier CSV téléchargé !' });
            }}
          >
            Télécharger en CSV
          </Button>
        </div>
      </Card>

      {/* Global Reset Danger Zone */}
      <Card
        variant="outlined"
        padding={18}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          borderColor: 'color-mix(in srgb, var(--ek-color-error) 45%, transparent)',
        }}
      >
        <div
          style={{
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--ek-color-error)',
          }}
        >
          <AlertTriangle size={18} /> Réinitialisation globale
        </div>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ek-color-on-surface-variant)' }}>
          Supprime toutes tes listes, tous les objets et toutes les photos enregistrées pour repartir sur
          une page entièrement vierge.
        </p>
        <div>
          <Button
            variant="filled"
            leadingIcon={<RotateCcw size={16} />}
            onClick={() => setConfirmResetOpen(true)}
            style={{
              backgroundColor: 'var(--ek-color-error)',
              color: 'var(--ek-color-on-error)',
            }}
          >
            Reset global (tout effacer)
          </Button>
        </div>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Confirmer le reset global ?"
        description="Cette action va effacer toutes tes listes, tes objets et tes photos enregistrées dans le navigateur. Elle est irréversible."
        actions={
          <>
            <Button variant="text" onClick={() => setConfirmResetOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="filled"
              leadingIcon={<RotateCcw size={16} />}
              onClick={() => {
                onGlobalReset();
                setConfirmResetOpen(false);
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
    </div>
  );
}
