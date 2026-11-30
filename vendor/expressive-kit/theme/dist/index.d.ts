import { ExpressiveColorScheme, ResolvedColorMode, ExpressiveColorMode, CuratedPaletteId, ExpressivePalette, PaletteStyle, ExpressiveContrastLevel } from '@expressive-kit/color';
import React from 'react';
import { ExpressiveMotionProfile } from '@expressive-kit/motion';

declare function colorSchemeToCssVars(scheme: ExpressiveColorScheme): Record<string, string>;
declare function applyColorSchemeToRoot(scheme: ExpressiveColorScheme, resolvedMode: ResolvedColorMode, contrast: string, fontScale: number): void;

interface RevealOrigin {
    readonly x: number;
    readonly y: number;
}
interface CircularRevealOptions {
    readonly disabled?: boolean;
    readonly durationMs?: number;
}
/**
 * Triggers a Material 3 Expressive circular theme reveal using the native View Transitions API.
 * Gracefully falls back to instant switching when unsupported or when reducedMotion / isCalm is active.
 */
declare function triggerCircularThemeReveal(origin: RevealOrigin | null | undefined, applyThemeUpdate: () => void, options?: CircularRevealOptions): void;
declare function extractRevealOrigin(eventOrOrigin?: RevealOrigin | {
    clientX: number;
    clientY: number;
} | null): RevealOrigin | undefined;

interface ExpressiveThemeState {
    readonly mode: ExpressiveColorMode;
    readonly resolvedMode: ResolvedColorMode;
    readonly isLight: boolean;
    readonly isOled: boolean;
    readonly paletteId: CuratedPaletteId | 'custom';
    readonly palette: ExpressivePalette;
    readonly customSeed: string;
    readonly customStyle: PaletteStyle;
    readonly contrast: ExpressiveContrastLevel;
    readonly fontScale: number;
    readonly scheme: ExpressiveColorScheme;
}
interface ExpressiveThemeContextValue extends ExpressiveThemeState {
    readonly setMode: (mode: ExpressiveColorMode, revealOrigin?: RevealOrigin | {
        clientX: number;
        clientY: number;
    } | null) => void;
    readonly setPaletteId: (id: CuratedPaletteId | 'custom', revealOrigin?: RevealOrigin | {
        clientX: number;
        clientY: number;
    } | null) => void;
    readonly setCustomSeed: (hex: string, style?: PaletteStyle, revealOrigin?: RevealOrigin | {
        clientX: number;
        clientY: number;
    } | null) => void;
    readonly setContrast: (contrast: ExpressiveContrastLevel) => void;
    readonly setFontScale: (scale: number) => void;
    readonly resetTheme: () => void;
}
interface ExpressiveThemeProviderProps {
    children: React.ReactNode;
    defaultMode?: ExpressiveColorMode;
    defaultPalette?: CuratedPaletteId;
    defaultContrast?: ExpressiveContrastLevel;
    defaultFontScale?: number;
    defaultMotionProfile?: ExpressiveMotionProfile;
    storageKey?: string | false;
}
declare function ExpressiveThemeProvider({ children, defaultMotionProfile, ...rest }: ExpressiveThemeProviderProps): React.JSX.Element;
declare function useExpressiveTheme(): ExpressiveThemeContextValue;
/**
 * Returns a tiny synchronous inline script for `<head>` to prevent FOUC on initial paint.
 */
declare function getAntiFoucScript(storageKey?: string): string;

export { type CircularRevealOptions, type ExpressiveThemeContextValue, ExpressiveThemeProvider, type ExpressiveThemeProviderProps, type ExpressiveThemeState, type RevealOrigin, applyColorSchemeToRoot, colorSchemeToCssVars, extractRevealOrigin, getAntiFoucScript, triggerCircularThemeReveal, useExpressiveTheme };
