import React, { useEffect, useState } from 'react';
import { Pin, PinOff, Sparkles } from 'lucide-react';
import { useWindowWidthClass } from '@expressive-kit/adaptive';
import {
  FloatingExpressiveDock,
  IconButton,
  TonalIconBadge,
  Tooltip,
  type NavDestination,
} from '@expressive-kit/components';
import { useExpressiveTheme } from '@expressive-kit/theme';

const SIDEBAR_PIN_KEY = 'm3e-sidebar-pinned-v1';

interface ArcSidebarShellProps {
  primaryDestinations: readonly NavDestination[];
  secondaryDestinations: readonly NavDestination[];
  selectedId: string;
  onSelect: (id: string) => void;
  children: React.ReactNode;
}

export function ArcSidebarShell({
  primaryDestinations,
  secondaryDestinations,
  selectedId,
  onSelect,
  children,
}: ArcSidebarShellProps) {
  const { isCompact } = useWindowWidthClass();
  const { scheme } = useExpressiveTheme();

  const [pinned, setPinned] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_PIN_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_PIN_KEY, String(pinned));
    } catch {
      // ignore
    }
  }, [pinned]);

  const allDestinations = [...primaryDestinations, ...secondaryDestinations];

  if (isCompact) {
    return (
      <div className="mobile-shell">
        <main className="mobile-main">{children}</main>
        <FloatingExpressiveDock
          destinations={allDestinations}
          selectedId={selectedId}
          onSelect={onSelect}
          styleVariant="shapes"
        />
      </div>
    );
  }

  const isExpanded = pinned || hovered;

  const renderNavButton = (dest: NavDestination) => {
    const active = dest.id === selectedId;
    return (
      <button
        key={dest.id}
        type="button"
        className="arc-nav-item"
        data-active={active}
        data-expanded={isExpanded}
        onClick={() => onSelect(dest.id)}
        aria-current={active ? 'page' : undefined}
        title={!isExpanded ? dest.label : undefined}
      >
        <span className="arc-nav-icon">
          {dest.icon}
          {!isExpanded && dest.badgeCount ? (
            <span className="arc-nav-dot-badge" aria-hidden="true" />
          ) : null}
        </span>
        <span className="arc-nav-label">{dest.label}</span>
        {isExpanded && dest.badgeCount ? (
          <span className="arc-nav-count-badge">{dest.badgeCount}</span>
        ) : null}
      </button>
    );
  };

  return (
    <div className="arc-shell">
      <aside
        className="arc-sidebar"
        data-expanded={isExpanded}
        data-pinned={pinned}
        onMouseEnter={() => {
          if (!pinned) setHovered(true);
        }}
        onMouseLeave={() => {
          if (!pinned) setHovered(false);
        }}
        aria-label="Navigation principale"
      >
        {/* Sidebar Header: Brand + Pin/Collapse Toggle */}
        <div className="arc-sidebar-header">
          <div className="arc-brand">
            <TonalIconBadge
              icon={<Sparkles size={19} />}
              accentColor={scheme.primary}
              size={40}
              shape="cookie9"
            />
            <div className="arc-brand-text" data-expanded={isExpanded}>
              <div className="arc-brand-title">Mes Dépenses</div>
              <div className="arc-brand-sub">Calculateur M3E</div>
            </div>
          </div>

          <div className="arc-pin-wrap" data-visible={isExpanded}>
            <Tooltip content={pinned ? 'Rétracter la barre (survol)' : 'Fixer la barre ouverte'}>
              <IconButton
                variant={pinned ? 'tonal' : 'standard'}
                size="sm"
                label={pinned ? 'Rétracter la barre latérale' : 'Fixer la barre latérale'}
                onClick={() => {
                  setPinned((prev) => {
                    const next = !prev;
                    if (!next) setHovered(false);
                    return next;
                  });
                }}
              >
                {pinned ? <Pin size={16} /> : <PinOff size={16} />}
              </IconButton>
            </Tooltip>
          </div>
        </div>

        {/* Primary navigation */}
        <nav className="arc-nav-group" aria-label="Calculateur et listes">
          {primaryDestinations.map(renderNavButton)}
        </nav>

        <div className="arc-sidebar-divider" aria-hidden="true" />

        {/* Secondary navigation: Apparence & Paramètres */}
        <nav className="arc-nav-group" aria-label="Apparence et paramètres">
          {secondaryDestinations.map(renderNavButton)}
        </nav>

        {/* Bottom quick status / pin hint */}
        <div className="arc-sidebar-footer">
          <button
            type="button"
            className="arc-pin-pill"
            data-expanded={isExpanded}
            onClick={() => {
              setPinned((prev) => {
                const next = !prev;
                if (!next) setHovered(false);
                return next;
              });
            }}
            aria-label={pinned ? 'Passer en mode rétracté' : 'Fixer la barre ouverte'}
            title={pinned ? 'Rétracter la barre' : 'Fixer la barre'}
          >
            {pinned ? <PinOff size={16} /> : <Pin size={16} />}
            <span className="arc-nav-label">
              {pinned ? 'Rétracter' : 'Fixer la barre'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main page framed in negative-space rounded canvas (Arc / Zen style) */}
      <main className="arc-main-frame">
        <div className="arc-main-scroll">{children}</div>
      </main>
    </div>
  );
}
