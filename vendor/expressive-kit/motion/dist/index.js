import {
  applyRubberBand,
  clampTimeScale,
  evaluateSpringAt,
  resolveMotionConfig,
  toMotionSpring
} from "./chunk-633HRPY7.js";

// src/haptics.ts
var WEB_VIBRATION_PATTERNS = {
  selection: 12,
  light: 18,
  medium: 28,
  heavy: 42,
  success: [24, 48, 18],
  warning: [24, 38, 24],
  error: [20, 40, 44]
};
var NoOpExpressiveHaptics = {
  isSupported: false,
  perform() {
  }
};
function createWebHaptics(enabled = true, throttleMs = 40) {
  const supported = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
  if (!enabled || !supported) {
    return {
      isSupported: supported,
      perform() {
      }
    };
  }
  let lastThrottledAt = 0;
  return {
    isSupported: true,
    perform(kind) {
      if (kind === "selection" || kind === "light") {
        const now = performance.now();
        if (now - lastThrottledAt < throttleMs) return;
        lastThrottledAt = now;
      }
      try {
        navigator.vibrate(WEB_VIBRATION_PATTERNS[kind]);
      } catch {
      }
    }
  };
}

// src/context.tsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
import { jsx } from "react/jsx-runtime";
var defaultResolved = resolveMotionConfig("expressive", false, 1);
var ExpressiveMotionContext = createContext({
  ...defaultResolved,
  setProfile: () => {
  },
  setTimeScale: () => {
  },
  hapticsEnabled: true,
  setHapticsEnabled: () => {
  },
  haptics: NoOpExpressiveHaptics,
  systemReducedMotion: false
});
function useSystemReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
function ExpressiveMotionProvider({
  children,
  defaultProfile = "expressive",
  profile: controlledProfile,
  onProfileChange,
  defaultTimeScale = 1,
  timeScale: controlledTimeScale,
  onTimeScaleChange,
  defaultHapticsEnabled = true
}) {
  const [internalProfile, setInternalProfile] = useState(defaultProfile);
  const [internalTimeScale, setInternalTimeScale] = useState(defaultTimeScale);
  const [hapticsEnabled, setHapticsEnabled] = useState(defaultHapticsEnabled);
  const systemReducedMotion = useSystemReducedMotion();
  const activeProfile = controlledProfile ?? internalProfile;
  const activeTimeScale = controlledTimeScale ?? internalTimeScale;
  const setProfile = useCallback(
    (next) => {
      if (controlledProfile === void 0) setInternalProfile(next);
      onProfileChange?.(next);
    },
    [controlledProfile, onProfileChange]
  );
  const setTimeScale = useCallback(
    (next) => {
      if (controlledTimeScale === void 0) setInternalTimeScale(next);
      onTimeScaleChange?.(next);
    },
    [controlledTimeScale, onTimeScaleChange]
  );
  const resolved = useMemo(
    () => resolveMotionConfig(activeProfile, systemReducedMotion, activeTimeScale),
    [activeProfile, systemReducedMotion, activeTimeScale]
  );
  const haptics = useMemo(() => createWebHaptics(hapticsEnabled), [hapticsEnabled]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.ekMotion = resolved.profile;
    document.documentElement.style.setProperty("--ek-motion-time-scale", String(resolved.timeScale));
  }, [resolved.profile, resolved.timeScale]);
  const value = useMemo(
    () => ({
      ...resolved,
      setProfile,
      setTimeScale,
      hapticsEnabled,
      setHapticsEnabled,
      haptics,
      systemReducedMotion
    }),
    [resolved, hapticsEnabled, haptics, systemReducedMotion]
  );
  return /* @__PURE__ */ jsx(ExpressiveMotionContext.Provider, { value, children: /* @__PURE__ */ jsx(MotionConfig, { reducedMotion: resolved.isInstant ? "always" : "never", children }) });
}
function useExpressiveMotion() {
  return useContext(ExpressiveMotionContext);
}
function useExpressiveHaptics() {
  return useContext(ExpressiveMotionContext).haptics;
}

// src/components.tsx
import { useEffect as useEffect2, useId, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import {
  getExpressiveShape,
  morphToSvgPath,
  shapeToSvgPath
} from "@expressive-kit/shapes";
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
function ExpressiveSurface({
  children,
  disabled = false,
  pressedScale = 0.96,
  hoverScale = 1.015,
  haptic = "selection",
  as = "div",
  onPress,
  onClick,
  onKeyDown,
  className = "",
  style,
  ...rest
}) {
  const motionCtx = useExpressiveMotion();
  const interactive = !disabled && !motionCtx.isCalm;
  const clickable = Boolean(onPress || onClick) && !disabled;
  const handleClick = (e) => {
    if (disabled) return;
    if (haptic) motionCtx.haptics.perform(haptic);
    onPress?.();
    onClick?.(e);
  };
  const handleKeyDown = (e) => {
    onKeyDown?.(e);
    if (clickable && as !== "button" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      if (haptic) motionCtx.haptics.perform(haptic);
      onPress?.();
    }
  };
  const MotionTag = as === "button" ? motion.button : as === "article" ? motion.article : motion.div;
  return /* @__PURE__ */ jsx2(
    MotionTag,
    {
      type: as === "button" ? "button" : void 0,
      role: clickable && as !== "button" ? "button" : void 0,
      tabIndex: clickable && as !== "button" ? 0 : void 0,
      whileHover: interactive ? { scale: hoverScale } : void 0,
      whileTap: interactive ? { scale: pressedScale } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      className: `ek-surface-interactive ${className}`.trim(),
      style: {
        cursor: disabled ? "not-allowed" : clickable ? "pointer" : void 0,
        opacity: disabled ? "var(--ek-opacity-disabled-content, 0.38)" : void 0,
        ...style
      },
      ...rest,
      children
    }
  );
}
function StaggeredReveal({
  children,
  index,
  maxAnimatedIndex = 8,
  staggerDelayMs = 45,
  travelDistancePx = 28,
  className,
  style
}) {
  const motionCtx = useExpressiveMotion();
  const shouldAnimate = !motionCtx.isCalm && index <= maxAnimatedIndex;
  if (!shouldAnimate) {
    return /* @__PURE__ */ jsx2("div", { className, style, children });
  }
  const delaySeconds = index * staggerDelayMs / 1e3 / motionCtx.timeScale;
  const spring = motionCtx.getTransition("slowSpatial");
  return /* @__PURE__ */ jsx2(
    motion.div,
    {
      className,
      style,
      initial: { opacity: 0, y: travelDistancePx },
      animate: { opacity: 1, y: 0 },
      transition: { ...spring, delay: delaySeconds },
      children
    }
  );
}
function MorphingShapeContainer({
  shapes,
  activeIndex,
  size = 96,
  containerColor = "var(--ek-color-primary-container)",
  contentColor = "var(--ek-color-on-primary-container)",
  rotateOnMorph = true,
  className = "",
  style,
  children
}) {
  const motionCtx = useExpressiveMotion();
  const safeIndex = Math.max(0, Math.min(shapes.length - 1, activeIndex));
  const targetShapeName = shapes[safeIndex] ?? "circle";
  const prevShapeRef = useRef(targetShapeName);
  const pathRef = useRef(null);
  const svgRef = useRef(null);
  const progress = useMotionValue(1);
  const clipId = useId();
  useEffect2(() => {
    const fromName = prevShapeRef.current;
    const toName = targetShapeName;
    const fromShape = getExpressiveShape(fromName);
    const toShape = getExpressiveShape(toName);
    if (fromName === toName || motionCtx.isInstant) {
      if (pathRef.current) {
        pathRef.current.setAttribute("d", shapeToSvgPath(toShape, 100, 100));
      }
      prevShapeRef.current = toName;
      return;
    }
    progress.set(0);
    const transition = motionCtx.getTransition("slowSpatial");
    const controls = animate(progress, 1, {
      ...transition,
      onUpdate: (latest) => {
        if (pathRef.current) {
          pathRef.current.setAttribute("d", morphToSvgPath(fromShape, toShape, latest, 100, 100));
        }
        if (svgRef.current && rotateOnMorph && !motionCtx.isCalm) {
          const deg = (safeIndex + latest - 1) * 90;
          svgRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
        }
      },
      onComplete: () => {
        prevShapeRef.current = toName;
      }
    });
    return () => {
      controls.stop();
      prevShapeRef.current = toName;
    };
  }, [targetShapeName, safeIndex, rotateOnMorph, motionCtx, progress]);
  const initialPathRef = useRef(null);
  if (initialPathRef.current === null) {
    initialPathRef.current = shapeToSvgPath(getExpressiveShape(targetShapeName), 100, 100);
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: `ek-morphing-shape ${className}`.trim(),
      style: {
        position: "relative",
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: contentColor,
        flexShrink: 0,
        ...style
      },
      children: [
        /* @__PURE__ */ jsx2(
          "svg",
          {
            ref: svgRef,
            viewBox: "0 0 100 100",
            width: size,
            height: size,
            "aria-hidden": "true",
            style: {
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              overflow: "visible"
            },
            children: /* @__PURE__ */ jsx2(
              "path",
              {
                ref: pathRef,
                id: clipId,
                d: initialPathRef.current,
                fill: containerColor,
                style: { transition: "fill var(--ek-motion-fast-effects-duration, 150ms) ease" }
              }
            )
          }
        ),
        /* @__PURE__ */ jsx2(
          "div",
          {
            style: {
              position: "relative",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            },
            children
          }
        )
      ]
    }
  );
}
function useExpressiveTransitions() {
  const motionCtx = useExpressiveMotion();
  const spatial = motionCtx.getTransition("defaultSpatial");
  const effects = motionCtx.getTransition("defaultEffects");
  const fastEffects = motionCtx.getTransition("fastEffects");
  return {
    fadeThrough: {
      initial: motionCtx.isInstant ? { opacity: 1 } : { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1, transition: effects },
      exit: motionCtx.isInstant ? { opacity: 0 } : { opacity: 0, transition: fastEffects }
    },
    sharedAxisHorizontal: (forward = true) => {
      const sign = forward ? 1 : -1;
      return {
        initial: motionCtx.isInstant ? { opacity: 1 } : { opacity: 0, x: sign * 32 },
        animate: { opacity: 1, x: 0, transition: spatial },
        exit: motionCtx.isInstant ? { opacity: 0 } : { opacity: 0, x: -sign * 24, transition: fastEffects }
      };
    }
  };
}
export {
  ExpressiveMotionProvider,
  ExpressiveSurface,
  MorphingShapeContainer,
  NoOpExpressiveHaptics,
  StaggeredReveal,
  applyRubberBand,
  clampTimeScale,
  createWebHaptics,
  evaluateSpringAt,
  resolveMotionConfig,
  toMotionSpring,
  useExpressiveHaptics,
  useExpressiveMotion,
  useExpressiveTransitions,
  useSystemReducedMotion
};
