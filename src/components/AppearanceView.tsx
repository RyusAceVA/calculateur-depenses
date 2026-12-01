import React from 'react';
import { motion } from 'motion/react';
import { Moon, Palette, RotateCcw, Sun, Sunset, Zap } from 'lucide-react';
import type { CuratedPaletteId, ExpressiveColorMode, ExpressiveContrastLevel } from '@expressive-kit/color';
import { useExpressiveMotion } from '@expressive-kit/motion';
import { useExpressiveTheme } from '@expressive-kit/theme';
import {
  Button,
  Card,
  ExpressiveSectionHeader,
  SegmentedControl,
  useSnackbar,
} from '@expressive-kit/components';

const PALETTE_OPTIONS: readonly { id: CuratedPaletteId; label: string; dotColor: string }[] = [
  { id: 'orchid', label: 'Orchidée', dotColor: 'oklch(0.62 0.2 330)' },
  { id: 'terracotta', label: 'Terracotta', dotColor: 'oklch(0.62 0.16 42)' },
  { id: 'cobalt', label: 'Cobalt', dotColor: 'oklch(0.56 0.2 262)' },
  { id: 'ocean', label: 'Océan', dotColor: 'oklch(0.58 0.14 215)' },
  { id: 'forest', label: 'Forêt', dotColor: 'oklch(0.56 0.15 150)' },
  { id: 'slate', label: 'Ardoise', dotColor: 'oklch(0.54 0.05 250)' },
];

export function AppearanceView() {
  const { mode, paletteId, contrast, setMode, setPaletteId, setContrast, resetTheme } =
    useExpressiveTheme();
  const motionCfg = useExpressiveMotion();
  const { showSnackbar } = useSnackbar();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <ExpressiveSectionHeader
        title="Apparence"
        subtitle="Personnalise les couleurs, le mode d’affichage et le contraste du design Material 3 Expressive."
      />

      <Card variant="filled" padding={20} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>Mode d’affichage</span>
          <div style={{ overflowX: 'auto', maxWidth: '100%', paddingBottom: 2 }}>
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
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: '0.94rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Palette size={16} /> Palette de couleurs
          </span>
          <div className="palette-swatch-grid">
            {PALETTE_OPTIONS.map((p) => (
              <motion.button
                key={p.id}
                type="button"
                className="palette-swatch-btn"
                data-selected={paletteId === p.id}
                whileHover={motionCfg.isCalm ? undefined : { y: -2, scale: 1.02 }}
                whileTap={motionCfg.isCalm ? undefined : { scale: 0.96 }}
                transition={motionCfg.getTransition('fastSpatial')}
                onClick={(e) => {
                  motionCfg.haptics.perform('selection');
                  setPaletteId(p.id, e);
                }}
              >
                <span
                  className="palette-swatch-dot"
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: p.dotColor,
                    flexShrink: 0,
                  }}
                />
                <span>{p.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>
            Niveau de contraste (Accessibilité WCAG)
          </span>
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

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
          <Button
            variant="outlined"
            size="sm"
            leadingIcon={<RotateCcw size={15} />}
            onClick={() => {
              resetTheme();
              showSnackbar({ message: 'Apparence réinitialisée par défaut.' });
            }}
          >
            Réinitialiser l’apparence
          </Button>
        </div>
      </Card>
    </div>
  );
}
