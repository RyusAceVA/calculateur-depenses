// src/generator.ts
function parseHex(hex) {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(clean)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.slice(0, 6);
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16 & 255) / 255,
    g: (num >> 8 & 255) / 255,
    b: (num & 255) / 255
  };
}
function rgbToHex(r, g, b) {
  const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  const hex = (n) => n.toString(16).padStart(2, "0").toUpperCase();
  return `#${hex(clampByte(r))}${hex(clampByte(g))}${hex(clampByte(b))}`;
}
function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function linearToSrgb(c) {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 31308e-7 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}
function relativeLuminance(hex) {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}
function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
function meetsWCAGAA(fg, bg, largeText = false) {
  return contrastRatio(fg, bg) >= (largeText ? 3 : 4.5);
}
function meetsWCAGAAA(fg, bg, largeText = false) {
  return contrastRatio(fg, bg) >= (largeText ? 4.5 : 7);
}
function lerpHex(hexA, hexB, fraction) {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const t = Math.max(0, Math.min(1, fraction));
  return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
}
function isLightHex(hex) {
  const { r, g, b } = parseHex(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.5;
}
function isLightScheme(scheme) {
  return isLightHex(scheme.background);
}
function toOklchChromaHue(hex) {
  const { r, g, b } = parseHex(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bOk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bOk);
  const hue = (Math.atan2(bOk, a) * 180 / Math.PI + 360) % 360;
  return { chroma, hue };
}
function oklabToLinearRgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [r, g, bl];
}
function isInGamut(rgb) {
  const eps = 1e-4;
  return rgb[0] >= -eps && rgb[0] <= 1 + eps && rgb[1] >= -eps && rgb[1] <= 1 + eps && rgb[2] >= -eps && rgb[2] <= 1 + eps;
}
function colorAtTone(hueDegrees, chroma, tone) {
  if (tone <= 0) return "#000000";
  if (tone >= 100) return "#FFFFFF";
  const targetY = tone > 8 ? Math.pow((tone + 16) / 116, 3) : tone / 903.2962962;
  const rad = hueDegrees * Math.PI / 180;
  const cosH = Math.cos(rad);
  const sinH = Math.sin(rad);
  const solveForChroma = (c) => {
    const a = c * cosH;
    const b = c * sinH;
    let lo = 0;
    let hi = 1;
    let rgb2 = [0, 0, 0];
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) * 0.5;
      rgb2 = oklabToLinearRgb(mid, a, b);
      const y = 0.2126 * rgb2[0] + 0.7152 * rgb2[1] + 0.0722 * rgb2[2];
      if (y < targetY) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return rgb2;
  };
  let rgb = solveForChroma(chroma);
  if (!isInGamut(rgb) && chroma > 0) {
    let lo = 0;
    let hi = chroma;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) * 0.5;
      const testRgb = solveForChroma(mid);
      if (isInGamut(testRgb)) {
        lo = mid;
        rgb = testRgb;
      } else {
        hi = mid;
      }
    }
  }
  return rgbToHex(linearToSrgb(rgb[0]), linearToSrgb(rgb[1]), linearToSrgb(rgb[2]));
}
function adjustChroma(base, style) {
  let c;
  switch (style) {
    case "soft":
      c = base * 0.55;
      break;
    case "vibrant":
      c = base > 0.03 ? Math.max(base * 1.28, 0.15) : base;
      break;
    case "tonal":
    default:
      c = base > 0.03 ? Math.max(base, 0.1) : base;
      break;
  }
  return Math.min(c, 0.32);
}
function toDuskScheme(dark) {
  const target = dark.onSurface;
  return {
    ...dark,
    background: lerpHex(dark.background, target, 0.07),
    surface: lerpHex(dark.surface, target, 0.07),
    surfaceDim: lerpHex(dark.surfaceDim, target, 0.07),
    surfaceContainerLowest: lerpHex(dark.surfaceContainerLowest, target, 0.05),
    surfaceContainerLow: lerpHex(dark.surfaceContainerLow, target, 0.08),
    surfaceContainer: lerpHex(dark.surfaceContainer, target, 0.08),
    surfaceContainerHigh: lerpHex(dark.surfaceContainerHigh, target, 0.09),
    surfaceContainerHighest: lerpHex(dark.surfaceContainerHighest, target, 0.1),
    surfaceVariant: lerpHex(dark.surfaceVariant, target, 0.1),
    surfaceBright: lerpHex(dark.surfaceBright, target, 0.1)
  };
}
function toOledScheme(dark) {
  const black = "#000000";
  return {
    ...dark,
    background: black,
    surface: black,
    surfaceDim: black,
    surfaceContainerLowest: black,
    surfaceContainerLow: lerpHex(black, dark.surfaceContainerLow, 0.55),
    surfaceContainer: lerpHex(black, dark.surfaceContainer, 0.72)
  };
}
function generateColorSchemesFromSeed(options) {
  const style = options.style ?? "tonal";
  const contrast = options.contrast ?? "standard";
  const { chroma: seedChroma, hue } = toOklchChromaHue(options.seed);
  const primaryChroma = adjustChroma(seedChroma, style);
  const secondaryCH = options.secondarySeed ? (() => {
    const s2 = toOklchChromaHue(options.secondarySeed);
    return { hue: s2.hue, chroma: adjustChroma(s2.chroma, style) * 0.8 };
  })() : { hue, chroma: Math.min(primaryChroma * 0.35, 0.06) };
  const tertiaryCH = options.tertiarySeed ? (() => {
    const t = toOklchChromaHue(options.tertiarySeed);
    return { hue: t.hue, chroma: adjustChroma(t.chroma, style) };
  })() : { hue: (hue + 60) % 360, chroma: primaryChroma * 0.82 };
  const rawNeutralChroma = style === "soft" ? 6e-3 : style === "vibrant" ? 0.018 : 0.012;
  const neutralChroma = Math.min(rawNeutralChroma, primaryChroma);
  const neutralVariantChroma = neutralChroma * 2;
  const p = (t) => colorAtTone(hue, primaryChroma, t);
  const s = (t) => colorAtTone(secondaryCH.hue, secondaryCH.chroma, t);
  const tr = (t) => colorAtTone(tertiaryCH.hue, tertiaryCH.chroma, t);
  const n = (t) => colorAtTone(hue, neutralChroma, t);
  const nv = (t) => colorAtTone(hue, neutralVariantChroma, t);
  const err = (t) => colorAtTone(27, 0.18, t);
  const lightPrimaryTone = contrast === "high" ? 22 : contrast === "medium" ? 30 : 40;
  const lightContainerTone = contrast === "high" ? 32 : contrast === "medium" ? 84 : 90;
  const lightOnContainerTone = contrast === "high" ? 100 : contrast === "medium" ? 10 : 10;
  const lightOnSurfaceVariantTone = contrast === "high" ? 14 : contrast === "medium" ? 22 : 30;
  const lightOutlineTone = contrast === "high" ? 24 : contrast === "medium" ? 38 : 50;
  const lightOutlineVariantTone = contrast === "high" ? 40 : contrast === "medium" ? 60 : 80;
  const darkPrimaryTone = contrast === "high" ? 94 : contrast === "medium" ? 87 : 80;
  const darkOnPrimaryTone = contrast === "high" ? 0 : contrast === "medium" ? 10 : 20;
  const darkContainerTone = contrast === "high" ? 80 : contrast === "medium" ? 42 : 30;
  const darkOnContainerTone = contrast === "high" ? 0 : contrast === "medium" ? 100 : 90;
  const darkOnSurfaceVariantTone = contrast === "high" ? 95 : contrast === "medium" ? 88 : 80;
  const darkOutlineTone = contrast === "high" ? 88 : contrast === "medium" ? 74 : 60;
  const darkOutlineVariantTone = contrast === "high" ? 66 : contrast === "medium" ? 48 : 30;
  const light = {
    primary: p(lightPrimaryTone),
    onPrimary: p(100),
    primaryContainer: p(lightContainerTone),
    onPrimaryContainer: p(lightOnContainerTone),
    inversePrimary: p(80),
    secondary: s(lightPrimaryTone),
    onSecondary: s(100),
    secondaryContainer: s(lightContainerTone),
    onSecondaryContainer: s(lightOnContainerTone),
    tertiary: tr(lightPrimaryTone),
    onTertiary: tr(100),
    tertiaryContainer: tr(lightContainerTone),
    onTertiaryContainer: tr(lightOnContainerTone),
    background: n(98),
    onBackground: n(10),
    surface: n(98),
    onSurface: n(10),
    surfaceVariant: nv(90),
    onSurfaceVariant: nv(lightOnSurfaceVariantTone),
    surfaceTint: p(lightPrimaryTone),
    inverseSurface: n(20),
    inverseOnSurface: n(95),
    error: err(lightPrimaryTone),
    onError: err(100),
    errorContainer: err(lightContainerTone),
    onErrorContainer: err(lightOnContainerTone),
    outline: nv(lightOutlineTone),
    outlineVariant: nv(lightOutlineVariantTone),
    scrim: "#000000",
    surfaceBright: n(98),
    surfaceDim: n(87),
    surfaceContainerLowest: n(100),
    surfaceContainerLow: n(96),
    surfaceContainer: n(94),
    surfaceContainerHigh: n(92),
    surfaceContainerHighest: n(90)
  };
  const dark = {
    primary: p(darkPrimaryTone),
    onPrimary: p(darkOnPrimaryTone),
    primaryContainer: p(darkContainerTone),
    onPrimaryContainer: p(darkOnContainerTone),
    inversePrimary: p(40),
    secondary: s(darkPrimaryTone),
    onSecondary: s(darkOnPrimaryTone),
    secondaryContainer: s(darkContainerTone),
    onSecondaryContainer: s(darkOnContainerTone),
    tertiary: tr(darkPrimaryTone),
    onTertiary: tr(darkOnPrimaryTone),
    tertiaryContainer: tr(darkContainerTone),
    onTertiaryContainer: tr(darkOnContainerTone),
    background: n(6),
    onBackground: n(90),
    surface: n(6),
    onSurface: n(90),
    surfaceVariant: nv(30),
    onSurfaceVariant: nv(darkOnSurfaceVariantTone),
    surfaceTint: p(darkPrimaryTone),
    inverseSurface: n(90),
    inverseOnSurface: n(20),
    error: err(darkPrimaryTone),
    onError: err(darkOnPrimaryTone),
    errorContainer: err(darkContainerTone),
    onErrorContainer: err(darkOnContainerTone),
    outline: nv(darkOutlineTone),
    outlineVariant: nv(darkOutlineVariantTone),
    scrim: "#000000",
    surfaceBright: n(24),
    surfaceDim: n(6),
    surfaceContainerLowest: n(4),
    surfaceContainerLow: n(10),
    surfaceContainer: n(12),
    surfaceContainerHigh: n(17),
    surfaceContainerHighest: n(22)
  };
  return {
    light,
    dark,
    dusk: toDuskScheme(dark),
    oled: toOledScheme(dark)
  };
}
function tonalPair(accentHex, isLight) {
  const { chroma, hue } = toOklchChromaHue(accentHex);
  const c = Math.max(0.05, Math.min(0.22, chroma));
  if (isLight) {
    return {
      container: colorAtTone(hue, c * 0.72, 90),
      onContainer: colorAtTone(hue, c, 28)
    };
  }
  return {
    container: colorAtTone(hue, c * 0.75, 28),
    onContainer: colorAtTone(hue, c * 0.85, 88)
  };
}
function createPaletteFromSeed(spec) {
  const cache = /* @__PURE__ */ new Map();
  const getBundle = (contrast) => {
    let bundle = cache.get(contrast);
    if (!bundle) {
      bundle = generateColorSchemesFromSeed({
        seed: spec.seed,
        secondarySeed: spec.secondarySeed,
        tertiarySeed: spec.tertiarySeed,
        style: spec.style,
        contrast
      });
      cache.set(contrast, bundle);
    }
    return bundle;
  };
  return {
    id: spec.id,
    name: spec.name,
    seed: spec.seed,
    style: spec.style,
    getScheme(mode, contrast = "standard") {
      return getBundle(contrast)[mode];
    }
  };
}
function extractDominantColorFromPixels(pixels, stride = 16) {
  let bestScore = -1;
  let bestR = 79;
  let bestG = 82;
  let bestB = 214;
  const step = Math.max(4, stride * 4);
  for (let i = 0; i < pixels.length - 3; i += step) {
    const a = pixels[i + 3] ?? 255;
    if (a < 180) continue;
    const r = pixels[i] ?? 0;
    const g = pixels[i + 1] ?? 0;
    const b = pixels[i + 2] ?? 0;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const lumWeight = 1 - Math.abs(lum - 0.5) * 1.6;
    const score = sat * 2.2 + Math.max(0, lumWeight);
    if (score > bestScore) {
      bestScore = score;
      bestR = r;
      bestG = g;
      bestB = b;
    }
  }
  return rgbToHex(bestR / 255, bestG / 255, bestB / 255);
}

// src/palettes.ts
var EXPRESSIVE_PALETTE_SEEDS = [
  { id: "cobalt", name: "Cobalt", seed: "#4F52D6", tertiarySeed: "#6B9E1B", style: "vibrant" },
  { id: "ocean", name: "Ocean", seed: "#006E9C", tertiarySeed: "#B54A5B", style: "tonal" },
  { id: "forest", name: "Forest", seed: "#1F7A3E", tertiarySeed: "#9C6200", style: "tonal" },
  { id: "terracotta", name: "Terracotta", seed: "#B84C19", tertiarySeed: "#6B53A6", style: "tonal" },
  { id: "orchid", name: "Orchid", seed: "#9A3E82", tertiarySeed: "#2B7A78", style: "tonal" },
  { id: "slate", name: "Slate", seed: "#566171", style: "soft" }
];
var ExpressivePalettes = {
  cobalt: createPaletteFromSeed(EXPRESSIVE_PALETTE_SEEDS[0]),
  ocean: createPaletteFromSeed(EXPRESSIVE_PALETTE_SEEDS[1]),
  forest: createPaletteFromSeed(EXPRESSIVE_PALETTE_SEEDS[2]),
  terracotta: createPaletteFromSeed(EXPRESSIVE_PALETTE_SEEDS[3]),
  orchid: createPaletteFromSeed(EXPRESSIVE_PALETTE_SEEDS[4]),
  slate: createPaletteFromSeed(EXPRESSIVE_PALETTE_SEEDS[5])
};
var CURATED_PALETTE_LIST = [
  ExpressivePalettes.cobalt,
  ExpressivePalettes.ocean,
  ExpressivePalettes.forest,
  ExpressivePalettes.terracotta,
  ExpressivePalettes.orchid,
  ExpressivePalettes.slate
];
function getCuratedPalette(id) {
  if (Object.hasOwn(ExpressivePalettes, id)) {
    return ExpressivePalettes[id];
  }
  return ExpressivePalettes.cobalt;
}
export {
  CURATED_PALETTE_LIST,
  EXPRESSIVE_PALETTE_SEEDS,
  ExpressivePalettes,
  colorAtTone,
  contrastRatio,
  createPaletteFromSeed,
  extractDominantColorFromPixels,
  generateColorSchemesFromSeed,
  getCuratedPalette,
  isLightHex,
  isLightScheme,
  lerpHex,
  linearToSrgb,
  meetsWCAGAA,
  meetsWCAGAAA,
  parseHex,
  relativeLuminance,
  rgbToHex,
  srgbToLinear,
  toDuskScheme,
  toOklchChromaHue,
  toOledScheme,
  tonalPair
};
