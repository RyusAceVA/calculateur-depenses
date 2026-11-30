type ExpressiveColorMode = 'system' | 'light' | 'dark' | 'dusk' | 'oled';
type ResolvedColorMode = 'light' | 'dark' | 'dusk' | 'oled';
type PaletteStyle = 'tonal' | 'soft' | 'vibrant';
type ExpressiveContrastLevel = 'standard' | 'medium' | 'high';
interface ExpressiveColorScheme {
    readonly primary: string;
    readonly onPrimary: string;
    readonly primaryContainer: string;
    readonly onPrimaryContainer: string;
    readonly inversePrimary: string;
    readonly secondary: string;
    readonly onSecondary: string;
    readonly secondaryContainer: string;
    readonly onSecondaryContainer: string;
    readonly tertiary: string;
    readonly onTertiary: string;
    readonly tertiaryContainer: string;
    readonly onTertiaryContainer: string;
    readonly background: string;
    readonly onBackground: string;
    readonly surface: string;
    readonly onSurface: string;
    readonly surfaceVariant: string;
    readonly onSurfaceVariant: string;
    readonly surfaceTint: string;
    readonly inverseSurface: string;
    readonly inverseOnSurface: string;
    readonly error: string;
    readonly onError: string;
    readonly errorContainer: string;
    readonly onErrorContainer: string;
    readonly outline: string;
    readonly outlineVariant: string;
    readonly scrim: string;
    readonly surfaceBright: string;
    readonly surfaceDim: string;
    readonly surfaceContainerLowest: string;
    readonly surfaceContainerLow: string;
    readonly surfaceContainer: string;
    readonly surfaceContainerHigh: string;
    readonly surfaceContainerHighest: string;
}
interface ExpressivePaletteSeed {
    readonly id: string;
    readonly name: string;
    readonly seed: string;
    readonly secondarySeed?: string;
    readonly tertiarySeed?: string;
    readonly style: PaletteStyle;
}
interface ExpressivePalette {
    readonly id: string;
    readonly name: string;
    readonly seed: string;
    readonly style: PaletteStyle;
    readonly getScheme: (mode: ResolvedColorMode, contrast?: ExpressiveContrastLevel) => ExpressiveColorScheme;
}
interface RgbColor {
    readonly r: number;
    readonly g: number;
    readonly b: number;
}
interface OklchChromaHue {
    readonly chroma: number;
    readonly hue: number;
}
interface TonalPair {
    readonly container: string;
    readonly onContainer: string;
}

declare function parseHex(hex: string): RgbColor;
declare function rgbToHex(r: number, g: number, b: number): string;
declare function srgbToLinear(c: number): number;
declare function linearToSrgb(c: number): number;
declare function relativeLuminance(hex: string): number;
declare function contrastRatio(hexA: string, hexB: string): number;
declare function meetsWCAGAA(fg: string, bg: string, largeText?: boolean): boolean;
declare function meetsWCAGAAA(fg: string, bg: string, largeText?: boolean): boolean;
declare function lerpHex(hexA: string, hexB: string, fraction: number): string;
declare function isLightHex(hex: string): boolean;
declare function isLightScheme(scheme: ExpressiveColorScheme): boolean;
declare function toOklchChromaHue(hex: string): OklchChromaHue;
/**
 * Generates an sRGB hex color at exact CIELAB L* perceptual tone (0..100)
 * using OKLCH hue & chroma with 22-iter luminance search + 14-iter gamut clamping.
 */
declare function colorAtTone(hueDegrees: number, chroma: number, tone: number): string;
declare function toDuskScheme(dark: ExpressiveColorScheme): ExpressiveColorScheme;
declare function toOledScheme(dark: ExpressiveColorScheme): ExpressiveColorScheme;
declare function generateColorSchemesFromSeed(options: {
    seed: string;
    secondarySeed?: string;
    tertiarySeed?: string;
    style?: PaletteStyle;
    contrast?: ExpressiveContrastLevel;
}): {
    light: ExpressiveColorScheme;
    dark: ExpressiveColorScheme;
    dusk: ExpressiveColorScheme;
    oled: ExpressiveColorScheme;
};
/**
 * Generates an accessible tonal (container, onContainer) badge pair from any accent color.
 * Exact parity with Android TonalPaletteGenerator.tonalPair(accent, isLight).
 */
declare function tonalPair(accentHex: string, isLight: boolean): TonalPair;
/**
 * Creates a memoized ExpressivePalette from a seed specification.
 */
declare function createPaletteFromSeed(spec: ExpressivePaletteSeed): ExpressivePalette;
/**
 * Extracts a vivid dominant seed color from RGBA pixel data (e.g., from an HTML Canvas
 * drawing album art or hero photography for Web Dynamic Color).
 */
declare function extractDominantColorFromPixels(pixels: Uint8ClampedArray, stride?: number): string;

declare const EXPRESSIVE_PALETTE_SEEDS: readonly ExpressivePaletteSeed[];
declare const ExpressivePalettes: {
    readonly cobalt: ExpressivePalette;
    readonly ocean: ExpressivePalette;
    readonly forest: ExpressivePalette;
    readonly terracotta: ExpressivePalette;
    readonly orchid: ExpressivePalette;
    readonly slate: ExpressivePalette;
};
type CuratedPaletteId = keyof typeof ExpressivePalettes;
declare const CURATED_PALETTE_LIST: readonly ExpressivePalette[];
declare function getCuratedPalette(id: string): ExpressivePalette;

export { CURATED_PALETTE_LIST, type CuratedPaletteId, EXPRESSIVE_PALETTE_SEEDS, type ExpressiveColorMode, type ExpressiveColorScheme, type ExpressiveContrastLevel, type ExpressivePalette, type ExpressivePaletteSeed, ExpressivePalettes, type OklchChromaHue, type PaletteStyle, type ResolvedColorMode, type RgbColor, type TonalPair, colorAtTone, contrastRatio, createPaletteFromSeed, extractDominantColorFromPixels, generateColorSchemesFromSeed, getCuratedPalette, isLightHex, isLightScheme, lerpHex, linearToSrgb, meetsWCAGAA, meetsWCAGAAA, parseHex, relativeLuminance, rgbToHex, srgbToLinear, toDuskScheme, toOklchChromaHue, toOledScheme, tonalPair };
