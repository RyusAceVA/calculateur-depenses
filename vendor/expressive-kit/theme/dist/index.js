// src/themeVars.ts
function camelToKebab(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}
function colorSchemeToCssVars(scheme) {
  const vars = {};
  for (const [key, value] of Object.entries(scheme)) {
    vars[`--ek-color-${camelToKebab(key)}`] = value;
  }
  return vars;
}
function applyColorSchemeToRoot(scheme, resolvedMode, contrast, fontScale) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const vars = colorSchemeToCssVars(scheme);
  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
  root.style.setProperty("--ek-font-scale", String(Math.max(0.8, Math.min(1.4, fontScale))));
  root.style.removeProperty("background-color");
  root.dataset.ekMode = resolvedMode;
  root.dataset.ekContrast = contrast;
  root.style.colorScheme = resolvedMode === "light" ? "light" : "dark";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", scheme.surface);
  }
}

// src/reveal.ts
import { flushSync } from "react-dom";
function triggerCircularThemeReveal(origin, applyThemeUpdate, options = {}) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    applyThemeUpdate();
    return;
  }
  const doc = document;
  if (options.disabled || typeof doc.startViewTransition !== "function") {
    applyThemeUpdate();
    return;
  }
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 1.05;
  const duration = options.durationMs ?? 520;
  document.documentElement.dataset.ekThemeRevealing = "true";
  try {
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        applyThemeUpdate();
      });
    });
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`]
        },
        {
          duration,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)"
        }
      );
    }).catch(() => {
    });
    transition.finished.finally(() => {
      delete document.documentElement.dataset.ekThemeRevealing;
    }).catch(() => {
    });
  } catch {
    delete document.documentElement.dataset.ekThemeRevealing;
    applyThemeUpdate();
  }
}
function extractRevealOrigin(eventOrOrigin) {
  if (!eventOrOrigin) return void 0;
  if ("clientX" in eventOrOrigin) {
    return { x: eventOrOrigin.clientX, y: eventOrOrigin.clientY };
  }
  return eventOrOrigin;
}

// src/ExpressiveThemeProvider.tsx
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  createPaletteFromSeed,
  getCuratedPalette,
  isLightScheme
} from "@expressive-kit/color";
import {
  ExpressiveMotionProvider,
  useExpressiveMotion
} from "@expressive-kit/motion";
import { jsx } from "react/jsx-runtime";
var DEFAULT_STORAGE_KEY = "expressive-kit-theme-v1";
var defaultPalette = getCuratedPalette("cobalt");
var defaultScheme = defaultPalette.getScheme("dark", "standard");
var ExpressiveThemeContext = createContext({
  mode: "system",
  resolvedMode: "dark",
  isLight: false,
  isOled: false,
  paletteId: "cobalt",
  palette: defaultPalette,
  customSeed: "#4F52D6",
  customStyle: "vibrant",
  contrast: "standard",
  fontScale: 1,
  scheme: defaultScheme,
  setMode: () => {
  },
  setPaletteId: () => {
  },
  setCustomSeed: () => {
  },
  setContrast: () => {
  },
  setFontScale: () => {
  },
  resetTheme: () => {
  }
});
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
var VALID_MODES = /* @__PURE__ */ new Set(["system", "light", "dark", "dusk", "oled"]);
var VALID_STYLES = /* @__PURE__ */ new Set(["tonal", "soft", "vibrant"]);
var VALID_CONTRASTS = /* @__PURE__ */ new Set(["standard", "medium", "high"]);
var VALID_PALETTES = /* @__PURE__ */ new Set(["cobalt", "ocean", "forest", "terracotta", "orchid", "slate", "custom"]);
var HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function readPersisted(storageKey) {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const out = {};
    if (typeof parsed.mode === "string" && VALID_MODES.has(parsed.mode)) {
      out.mode = parsed.mode;
    }
    if (typeof parsed.paletteId === "string" && VALID_PALETTES.has(parsed.paletteId)) {
      out.paletteId = parsed.paletteId;
    }
    if (typeof parsed.customSeed === "string" && HEX_RE.test(parsed.customSeed.trim())) {
      out.customSeed = parsed.customSeed.trim();
    }
    if (typeof parsed.customStyle === "string" && VALID_STYLES.has(parsed.customStyle)) {
      out.customStyle = parsed.customStyle;
    }
    if (typeof parsed.contrast === "string" && VALID_CONTRASTS.has(parsed.contrast)) {
      out.contrast = parsed.contrast;
    }
    if (typeof parsed.fontScale === "number" && Number.isFinite(parsed.fontScale)) {
      out.fontScale = Math.max(0.8, Math.min(1.4, parsed.fontScale));
    }
    return out;
  } catch {
    return {};
  }
}
function useSystemDarkPreference() {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setDark(e.matches);
    setDark(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return dark;
}
function ThemeInner({
  children,
  defaultMode = "system",
  defaultPalette: initialPalette = "cobalt",
  defaultContrast = "standard",
  defaultFontScale = 1,
  storageKey = DEFAULT_STORAGE_KEY
}) {
  const motionCtx = useExpressiveMotion();
  const systemDark = useSystemDarkPreference();
  const initial = useMemo(
    () => storageKey ? readPersisted(storageKey) : {},
    [storageKey]
  );
  const [mode, setModeState] = useState(initial.mode ?? defaultMode);
  const [paletteId, setPaletteIdState] = useState(
    initial.paletteId ?? initialPalette
  );
  const [customSeed, setCustomSeedState] = useState(initial.customSeed ?? "#4F52D6");
  const [customStyle, setCustomStyleState] = useState(
    initial.customStyle ?? "vibrant"
  );
  const [contrast, setContrastState] = useState(
    initial.contrast ?? defaultContrast
  );
  const [fontScale, setFontScaleState] = useState(initial.fontScale ?? defaultFontScale);
  const resolvedMode = mode === "system" ? systemDark ? "dark" : "light" : mode;
  const palette = useMemo(() => {
    if (paletteId === "custom") {
      return createPaletteFromSeed({
        id: "custom",
        name: "Custom",
        seed: customSeed,
        style: customStyle
      });
    }
    return getCuratedPalette(paletteId);
  }, [paletteId, customSeed, customStyle]);
  const scheme = useMemo(
    () => palette.getScheme(resolvedMode, contrast),
    [palette, resolvedMode, contrast]
  );
  useIsomorphicLayoutEffect(() => {
    applyColorSchemeToRoot(scheme, resolvedMode, contrast, fontScale);
  }, [scheme, resolvedMode, contrast, fontScale]);
  useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      const payload = {
        mode,
        paletteId,
        customSeed,
        customStyle,
        contrast,
        fontScale
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
    }
  }, [storageKey, mode, paletteId, customSeed, customStyle, contrast, fontScale]);
  const setMode = useCallback(
    (nextMode, revealOrigin) => {
      const origin = extractRevealOrigin(revealOrigin);
      const durationMs = Math.round(520 / motionCtx.timeScale);
      triggerCircularThemeReveal(origin, () => setModeState(nextMode), {
        disabled: motionCtx.isCalm || !origin,
        durationMs
      });
    },
    [motionCtx.isCalm, motionCtx.timeScale]
  );
  const setPaletteId = useCallback(
    (nextId, revealOrigin) => {
      const origin = extractRevealOrigin(revealOrigin);
      const durationMs = Math.round(520 / motionCtx.timeScale);
      triggerCircularThemeReveal(origin, () => setPaletteIdState(nextId), {
        disabled: motionCtx.isCalm || !origin,
        durationMs
      });
    },
    [motionCtx.isCalm, motionCtx.timeScale]
  );
  const setCustomSeed = useCallback(
    (hex, style, revealOrigin) => {
      const origin = extractRevealOrigin(revealOrigin);
      const durationMs = Math.round(520 / motionCtx.timeScale);
      triggerCircularThemeReveal(
        origin,
        () => {
          setCustomSeedState(hex);
          if (style) setCustomStyleState(style);
          setPaletteIdState("custom");
        },
        {
          disabled: motionCtx.isCalm || !origin,
          durationMs
        }
      );
    },
    [motionCtx.isCalm, motionCtx.timeScale]
  );
  const setContrast = useCallback((next) => {
    setContrastState(next);
  }, []);
  const setFontScale = useCallback((next) => {
    setFontScaleState(Math.max(0.8, Math.min(1.4, next)));
  }, []);
  const resetTheme = useCallback(() => {
    setModeState(defaultMode);
    setPaletteIdState(initialPalette);
    setCustomSeedState("#4F52D6");
    setCustomStyleState("vibrant");
    setContrastState(defaultContrast);
    setFontScaleState(defaultFontScale);
  }, [defaultMode, initialPalette, defaultContrast, defaultFontScale]);
  const value = useMemo(
    () => ({
      mode,
      resolvedMode,
      isLight: isLightScheme(scheme),
      isOled: resolvedMode === "oled",
      paletteId,
      palette,
      customSeed,
      customStyle,
      contrast,
      fontScale,
      scheme,
      setMode,
      setPaletteId,
      setCustomSeed,
      setContrast,
      setFontScale,
      resetTheme
    }),
    [
      mode,
      resolvedMode,
      scheme,
      paletteId,
      palette,
      customSeed,
      customStyle,
      contrast,
      fontScale,
      setMode,
      setPaletteId,
      setCustomSeed,
      setContrast,
      setFontScale,
      resetTheme
    ]
  );
  return /* @__PURE__ */ jsx(ExpressiveThemeContext.Provider, { value, children });
}
function ExpressiveThemeProvider({
  children,
  defaultMotionProfile = "expressive",
  ...rest
}) {
  return /* @__PURE__ */ jsx(ExpressiveMotionProvider, { defaultProfile: defaultMotionProfile, children: /* @__PURE__ */ jsx(ThemeInner, { ...rest, children }) });
}
function useExpressiveTheme() {
  return useContext(ExpressiveThemeContext);
}
function getAntiFoucScript(storageKey = DEFAULT_STORAGE_KEY) {
  return `(function(){try{var raw=localStorage.getItem(${JSON.stringify(storageKey)});var s=raw?JSON.parse(raw):{};var m=s.mode||'system';var dark=window.matchMedia('(prefers-color-scheme: dark)').matches;var r=m==='system'?(dark?'dark':'light'):m;document.documentElement.dataset.ekMode=r;document.documentElement.style.colorScheme=r==='light'?'light':'dark';document.documentElement.style.backgroundColor=r==='oled'?'#000000':r==='light'?'#FAF8FF':'#121318';}catch(e){}})();`;
}
export {
  ExpressiveThemeProvider,
  applyColorSchemeToRoot,
  colorSchemeToCssVars,
  extractRevealOrigin,
  getAntiFoucScript,
  triggerCircularThemeReveal,
  useExpressiveTheme
};
