// src/actions.tsx
import { useEffect as useEffect2, useId as useId2, useRef as useRef2, useState as useState2 } from "react";
import { AnimatePresence as AnimatePresence2, motion as motion2 } from "motion/react";
import { ChevronDown, Check } from "lucide-react";
import { useExpressiveMotion as useExpressiveMotion2 } from "@expressive-kit/motion";
import { useWindowWidthClass } from "@expressive-kit/adaptive";
import { segmentedHorizontalRadius } from "@expressive-kit/shapes";

// src/feedback.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { X, AlertCircle, Inbox, Sparkles } from "lucide-react";
import {
  DEFAULT_LOADING_MORPH_SEQUENCE,
  getExpressiveShape,
  morphToSvgPath,
  shapeToSvgPath
} from "@expressive-kit/shapes";
import { useExpressiveMotion } from "@expressive-kit/motion";
import { jsx, jsxs } from "react/jsx-runtime";
var FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
function useModalAccessibility(open, containerRef, onClose, dismissible = true) {
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const rafId = requestAnimationFrame(() => {
      const root = containerRef.current;
      if (!root) return;
      const first = root.querySelector(FOCUSABLE_SELECTOR);
      (first ?? root).focus();
    });
    const onKeyDown = (e) => {
      if (e.key === "Escape" && dismissible) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && containerRef.current) {
        const focusables = Array.from(
          containerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, containerRef, onClose, dismissible]);
}
function useInViewport(ref) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setVisible(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return visible;
}
function LoadingIndicator({
  size = 44,
  contained = false,
  color = "var(--ek-color-primary)",
  containerColor = "var(--ek-color-primary-container)",
  shapes = DEFAULT_LOADING_MORPH_SEQUENCE,
  label = "Loading"
}) {
  const motionCtx = useExpressiveMotion();
  const hostRef = useRef(null);
  const pathRef = useRef(null);
  const svgRef = useRef(null);
  const inView = useInViewport(hostRef);
  useEffect(() => {
    if (motionCtx.isCalm || !inView || shapes.length < 2) return;
    let frameId = 0;
    const start = performance.now();
    const stepMs = 680 / motionCtx.timeScale;
    const tick = (now) => {
      if (document.visibilityState === "visible") {
        const elapsed = Math.max(0, now - start);
        const totalIdx = elapsed / stepMs;
        const idx = Math.floor(totalIdx) % shapes.length;
        const nextIdx = (idx + 1) % shapes.length;
        const localT = totalIdx - Math.floor(totalIdx);
        const eased = localT < 0.5 ? 4 * localT * localT * localT : 1 - Math.pow(-2 * localT + 2, 3) / 2;
        const from = getExpressiveShape(shapes[idx]);
        const to = getExpressiveShape(shapes[nextIdx]);
        if (pathRef.current) {
          pathRef.current.setAttribute("d", morphToSvgPath(from, to, eased, 100, 100));
        }
        if (svgRef.current) {
          const deg = totalIdx * 72 % 360;
          svgRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
        }
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [motionCtx.isCalm, motionCtx.timeScale, shapes, inView]);
  const initialPath = useMemo(
    () => shapeToSvgPath(getExpressiveShape(shapes[0] ?? "softBurst"), 100, 100),
    [shapes]
  );
  const innerSize = contained ? Math.round(size * 0.66) : size;
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref: hostRef,
      role: "progressbar",
      "aria-label": label,
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: contained ? "50%" : void 0,
        background: contained ? containerColor : void 0,
        flexShrink: 0
      },
      children: /* @__PURE__ */ jsx("svg", { ref: svgRef, viewBox: "0 0 100 100", width: innerSize, height: innerSize, "aria-hidden": "true", children: /* @__PURE__ */ jsx(
        "path",
        {
          ref: pathRef,
          d: initialPath,
          fill: contained ? "var(--ek-color-on-primary-container)" : color
        }
      ) })
    }
  );
}
function buildCircularWavePath(size, thickness, amplitude, clamped, phase) {
  const r = (size - thickness * 2 - amplitude * 2) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const totalAngle = clamped / 100 * Math.PI * 2;
  const steps = 64;
  const activePts = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const angle = -Math.PI / 2 + f * totalAngle;
    const wave = clamped > 0 && clamped < 100 ? Math.sin(angle * 8 + phase) * (amplitude * 0.65) : 0;
    const rr = r + wave;
    const x = cx + Math.cos(angle) * rr;
    const y = cy + Math.sin(angle) * rr;
    activePts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return activePts.join(" ");
}
function buildLinearWavePath(width, height, amplitude, wavelength, clamped, phase) {
  const midY = height / 2;
  const activeEnd = clamped / 100 * (width - 8);
  const amp = clamped > 0 && clamped < 100 ? amplitude : 0;
  const pts = [];
  for (let x = 4; x <= activeEnd; x += 3) {
    const y = midY + Math.sin(x / wavelength * Math.PI * 2 - phase) * amp;
    pts.push(`${x === 4 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(2)}`);
  }
  return pts.join(" ");
}
function WavyProgress({
  variant = "linear",
  value,
  height = 18,
  size = 56,
  thickness = 4.5,
  amplitude = 3.5,
  wavelength = 24,
  label = "Progress"
}) {
  const motionCtx = useExpressiveMotion();
  const hostRef = useRef(null);
  const pathRef = useRef(null);
  const inView = useInViewport(hostRef);
  const determinate = value !== void 0;
  const clamped = determinate ? Math.max(0, Math.min(100, value)) : 45;
  const linearWidth = 320;
  useEffect(() => {
    const shouldAnimate = !motionCtx.isCalm && inView && (!determinate || clamped > 0 && clamped < 100);
    if (!shouldAnimate) {
      if (pathRef.current) {
        pathRef.current.setAttribute(
          "d",
          variant === "circular" ? buildCircularWavePath(size, thickness, amplitude, clamped, 0) : buildLinearWavePath(linearWidth, height, amplitude, wavelength, clamped, 0)
        );
      }
      return;
    }
    let rafId = 0;
    let phase = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1e3);
      last = now;
      if (document.visibilityState === "visible" && pathRef.current) {
        phase = (phase + dt * 4.5 * motionCtx.timeScale) % (Math.PI * 2);
        const d = variant === "circular" ? buildCircularWavePath(size, thickness, amplitude, clamped, phase) : buildLinearWavePath(linearWidth, height, amplitude, wavelength, clamped, phase);
        pathRef.current.setAttribute("d", d);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [variant, size, height, thickness, amplitude, wavelength, clamped, determinate, motionCtx.isCalm, motionCtx.timeScale, inView]);
  if (variant === "circular") {
    const r = (size - thickness * 2 - amplitude * 2) / 2;
    const cx = size / 2;
    const cy = size / 2;
    const initialD2 = buildCircularWavePath(size, thickness, amplitude, clamped, 0);
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: hostRef,
        role: "progressbar",
        "aria-label": label,
        "aria-valuenow": determinate ? Math.round(clamped) : void 0,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        style: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: size, height: size },
        children: /* @__PURE__ */ jsxs("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, children: [
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx,
              cy,
              r,
              fill: "none",
              stroke: "var(--ek-color-secondary-container)",
              strokeWidth: thickness
            }
          ),
          clamped > 0 && /* @__PURE__ */ jsx(
            "path",
            {
              ref: pathRef,
              d: initialD2,
              fill: "none",
              stroke: "var(--ek-color-primary)",
              strokeWidth: thickness,
              strokeLinecap: "round"
            }
          )
        ] })
      }
    );
  }
  const midY = height / 2;
  const activeEnd = clamped / 100 * (linearWidth - 8);
  const gap = 8;
  const initialD = buildLinearWavePath(linearWidth, height, amplitude, wavelength, clamped, 0);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: hostRef,
      role: "progressbar",
      "aria-label": label,
      "aria-valuenow": determinate ? Math.round(clamped) : void 0,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      style: { width: "100%" },
      children: /* @__PURE__ */ jsxs(
        "svg",
        {
          viewBox: `0 0 ${linearWidth} ${height}`,
          preserveAspectRatio: "none",
          style: { width: "100%", height, display: "block", overflow: "visible" },
          children: [
            activeEnd + gap < linearWidth - 4 && /* @__PURE__ */ jsx(
              "line",
              {
                x1: Math.max(4, activeEnd + gap),
                y1: midY,
                x2: linearWidth - 4,
                y2: midY,
                stroke: "var(--ek-color-secondary-container)",
                strokeWidth: thickness,
                strokeLinecap: "round"
              }
            ),
            /* @__PURE__ */ jsx(
              "path",
              {
                ref: pathRef,
                d: initialD,
                fill: "none",
                stroke: "var(--ek-color-primary)",
                strokeWidth: thickness,
                strokeLinecap: "round"
              }
            ),
            /* @__PURE__ */ jsx("circle", { cx: linearWidth - 4, cy: midY, r: thickness * 0.45, fill: "var(--ek-color-primary)" })
          ]
        }
      )
    }
  );
}
function ExpressiveSkeleton({
  width = "100%",
  height = 24,
  radius = "var(--ek-radius-card, 20px)",
  className = "",
  style
}) {
  const motionCtx = useExpressiveMotion();
  return /* @__PURE__ */ jsx(
    "div",
    {
      "aria-hidden": "true",
      className: `ek-skeleton ${motionCtx.isCalm ? "ek-skeleton--calm" : ""} ${className}`.trim(),
      style: { width, height, borderRadius: radius, ...style }
    }
  );
}
function ExpressiveStateView({
  icon,
  title,
  description,
  isError = false,
  actionLabel,
  onAction
}) {
  const cookiePath = useMemo(() => shapeToSvgPath(getExpressiveShape("cookie9"), 100, 100), []);
  const bg = isError ? "var(--ek-color-error-container)" : "var(--ek-color-surface-container-high)";
  const fg = isError ? "var(--ek-color-on-error-container)" : "var(--ek-color-primary)";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: isError ? "alert" : "status",
      style: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        padding: "32px 20px",
        gap: 14
      },
      children: [
        /* @__PURE__ */ jsxs("div", { style: { position: "relative", width: 96, height: 96, display: "flex", alignItems: "center", justifyContent: "center" }, children: [
          /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", width: 96, height: 96, "aria-hidden": "true", style: { position: "absolute", inset: 0 }, children: /* @__PURE__ */ jsx("path", { d: cookiePath, fill: bg }) }),
          /* @__PURE__ */ jsx("span", { style: { position: "relative", zIndex: 1, color: fg, display: "inline-flex" }, children: icon ?? (isError ? /* @__PURE__ */ jsx(AlertCircle, { size: 36 }) : /* @__PURE__ */ jsx(Inbox, { size: 36 })) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "ek-title-medium-emphasized", style: { color: "var(--ek-color-on-surface)" }, children: title }),
        /* @__PURE__ */ jsx("p", { className: "ek-body-medium", style: { margin: 0, maxWidth: 360, color: "var(--ek-color-on-surface-variant)" }, children: description }),
        actionLabel && onAction && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onAction,
            className: "ek-btn ek-btn--filled ek-btn--press-morph",
            style: { minHeight: 48, paddingInline: 24, borderRadius: 9999, fontWeight: 600, marginTop: 4 },
            children: actionLabel
          }
        )
      ]
    }
  );
}
function ExpressiveSnackbarCard({
  item,
  onDismiss
}) {
  const cookiePath = useMemo(() => shapeToSvgPath(getExpressiveShape("cookie9"), 100, 100), []);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        borderRadius: "var(--ek-radius-hero-card, 28px)",
        background: "var(--ek-color-primary-container)",
        color: "var(--ek-color-on-primary-container)",
        boxShadow: "0 8px 28px rgba(0,0,0,0.24)",
        maxWidth: 460,
        width: "100%"
      },
      children: [
        /* @__PURE__ */ jsxs("div", { style: { position: "relative", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }, children: [
          /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", width: 40, height: 40, "aria-hidden": "true", style: { position: "absolute", inset: 0 }, children: /* @__PURE__ */ jsx("path", { d: cookiePath, fill: "var(--ek-color-primary)" }) }),
          /* @__PURE__ */ jsx("span", { style: { position: "relative", zIndex: 1, color: "var(--ek-color-on-primary)", display: "inline-flex" }, children: item.icon ?? /* @__PURE__ */ jsx(Sparkles, { size: 18 }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "ek-body-medium", style: { flex: 1, fontWeight: 500 }, children: item.message }),
        item.actionLabel && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              item.onAction?.();
              onDismiss();
            },
            className: "ek-btn",
            style: {
              minHeight: 36,
              paddingInline: 14,
              borderRadius: 9999,
              background: "var(--ek-color-primary)",
              color: "var(--ek-color-on-primary)",
              fontWeight: 600,
              fontSize: "0.8125rem"
            },
            children: item.actionLabel
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": "Dismiss notification",
            onClick: onDismiss,
            className: "ek-icon-btn",
            style: { width: 34, height: 34, borderRadius: 9999, background: "transparent", color: "inherit" },
            children: /* @__PURE__ */ jsx(X, { size: 16 })
          }
        )
      ]
    }
  );
}
var SnackbarContext = createContext({
  showSnackbar: () => {
  },
  dismissSnackbar: () => {
  }
});
function SnackbarProvider({ children }) {
  const motionCtx = useExpressiveMotion();
  const [items, setItems] = useState([]);
  const timersRef = useRef(/* @__PURE__ */ new Map());
  const dismissSnackbar = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer !== void 0) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);
  const showSnackbar = useCallback(
    (opts) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setItems((prev) => [...prev.slice(-2), { ...opts, id }]);
      const duration = opts.durationMs ?? 4200;
      if (duration > 0) {
        const handle = window.setTimeout(() => dismissSnackbar(id), duration);
        timersRef.current.set(id, handle);
      }
    },
    [dismissSnackbar]
  );
  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((handle) => window.clearTimeout(handle));
      map.clear();
    };
  }, []);
  const contextValue = useMemo(
    () => ({ showSnackbar, dismissSnackbar }),
    [showSnackbar, dismissSnackbar]
  );
  return /* @__PURE__ */ jsxs(SnackbarContext.Provider, { value: contextValue, children: [
    children,
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "fixed",
          bottom: 24,
          right: 20,
          left: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          zIndex: 1200,
          pointerEvents: "none"
        },
        children: /* @__PURE__ */ jsx(AnimatePresence, { children: items.map((item) => /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 24, scale: 0.94 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 16, scale: 0.94 },
            transition: motionCtx.getTransition("defaultSpatial"),
            style: { pointerEvents: "auto", width: "100%", maxWidth: 460 },
            children: /* @__PURE__ */ jsx(ExpressiveSnackbarCard, { item, onDismiss: () => dismissSnackbar(item.id) })
          },
          item.id
        )) })
      }
    )
  ] });
}
function useSnackbar() {
  return useContext(SnackbarContext);
}
function Toast({
  message,
  tone = "neutral"
}) {
  const styles = {
    neutral: { background: "var(--ek-color-inverse-surface)", color: "var(--ek-color-inverse-on-surface)" },
    success: { background: "var(--ek-color-tertiary-container)", color: "var(--ek-color-on-tertiary-container)" },
    error: { background: "var(--ek-color-error-container)", color: "var(--ek-color-on-error-container)" }
  }[tone];
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "status",
      style: {
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 18px",
        borderRadius: "var(--ek-radius-full)",
        fontWeight: 500,
        fontSize: "0.875rem",
        boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
        ...styles
      },
      children: message
    }
  );
}
function Dialog({
  open,
  onClose,
  title,
  description,
  dismissible = true,
  children,
  actions
}) {
  const motionCtx = useExpressiveMotion();
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  useModalAccessibility(open, dialogRef, onClose, dismissible);
  const content = /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(
    motion.div,
    {
      className: "ek-scrim",
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: motionCtx.getTransition("fastEffects"),
      onClick: (e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      },
      children: /* @__PURE__ */ jsxs(
        motion.div,
        {
          ref: dialogRef,
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": titleId,
          "aria-describedby": description ? descId : void 0,
          tabIndex: -1,
          initial: { opacity: 0, scale: 0.92, y: 16 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.94, y: 12 },
          transition: motionCtx.getTransition("defaultSpatial"),
          style: {
            width: "100%",
            maxWidth: 480,
            padding: 24,
            borderRadius: "var(--ek-radius-dialog, 28px)",
            background: "var(--ek-color-surface-container-high)",
            color: "var(--ek-color-on-surface)",
            boxShadow: "0 16px 48px rgba(0,0,0,0.34)",
            border: "1px solid var(--ek-color-outline-variant)",
            outline: "none"
          },
          children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [
              /* @__PURE__ */ jsx("h2", { id: titleId, className: "ek-headline-small-emphasized", style: { margin: 0 }, children: title }),
              dismissible && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  "aria-label": "Close dialog",
                  onClick: onClose,
                  className: "ek-icon-btn",
                  style: { width: 40, height: 40, borderRadius: 9999, background: "transparent", color: "var(--ek-color-on-surface-variant)" },
                  children: /* @__PURE__ */ jsx(X, { size: 20 })
                }
              )
            ] }),
            description && /* @__PURE__ */ jsx("p", { id: descId, className: "ek-body-medium", style: { margin: "10px 0 0", color: "var(--ek-color-on-surface-variant)" }, children: description }),
            children && /* @__PURE__ */ jsx("div", { style: { marginTop: 18 }, children }),
            actions && /* @__PURE__ */ jsx("div", { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }, children: actions })
          ]
        }
      )
    }
  ) });
  return typeof document !== "undefined" ? createPortal(content, document.body) : content;
}
var SheetDismissContext = createContext(null);
function useSheetDismiss() {
  return useContext(SheetDismissContext);
}
function ExpressiveBottomSheet({
  open,
  onClose,
  title,
  ariaLabel = "Bottom sheet",
  dismissible = true,
  children
}) {
  const motionCtx = useExpressiveMotion();
  const titleId = useId();
  const sheetRef = useRef(null);
  const dragY = useMotionValue(0);
  useModalAccessibility(open, sheetRef, onClose, dismissible);
  useEffect(() => {
    if (open) dragY.set(0);
  }, [open, dragY]);
  const content = /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(
    motion.div,
    {
      className: "ek-scrim",
      style: { alignItems: "flex-end", padding: 0 },
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: motionCtx.getTransition("fastEffects"),
      onClick: (e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      },
      children: /* @__PURE__ */ jsxs(
        motion.div,
        {
          ref: sheetRef,
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": title ? titleId : void 0,
          "aria-label": title ? void 0 : ariaLabel,
          tabIndex: -1,
          drag: dismissible ? "y" : false,
          dragConstraints: { top: 0 },
          dragElastic: { top: 0.08, bottom: 0.5 },
          style: {
            y: dragY,
            width: "100%",
            maxWidth: 640,
            maxHeight: "86dvh",
            overflowY: "auto",
            borderRadius: "28px 28px 0 0",
            background: "var(--ek-color-surface-container-low)",
            color: "var(--ek-color-on-surface)",
            padding: "12px 24px 32px",
            boxShadow: "0 -12px 40px rgba(0,0,0,0.28)",
            borderTop: "1px solid var(--ek-color-outline-variant)",
            outline: "none"
          },
          initial: { y: "100%" },
          animate: { y: 0 },
          exit: { y: "100%" },
          transition: motionCtx.getTransition("slowSpatial"),
          onDragEnd: (_, info) => {
            if (dismissible && (info.offset.y > 110 || info.velocity.y > 600)) {
              onClose();
            } else {
              animate(dragY, 0, motionCtx.getTransition("defaultSpatial"));
            }
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { display: "flex", justifyContent: "center", padding: "6px 0 14px", cursor: dismissible ? "grab" : "default" }, children: /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  width: 40,
                  height: 5,
                  borderRadius: 9999,
                  background: "var(--ek-color-outline-variant)"
                }
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }, children: [
              title ? /* @__PURE__ */ jsx("h2", { id: titleId, className: "ek-title-large-emphasized", style: { margin: 0 }, children: title }) : /* @__PURE__ */ jsx("span", {}),
              dismissible && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  "aria-label": "Close sheet",
                  onClick: onClose,
                  className: "ek-icon-btn",
                  style: { width: 40, height: 40, borderRadius: 9999, background: "transparent", color: "var(--ek-color-on-surface-variant)" },
                  children: /* @__PURE__ */ jsx(X, { size: 20 })
                }
              )
            ] }),
            /* @__PURE__ */ jsx(SheetDismissContext.Provider, { value: onClose, children })
          ]
        }
      )
    }
  ) });
  return typeof document !== "undefined" ? createPortal(content, document.body) : content;
}
function Tooltip({ content, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const existingDescribedBy = children.props?.["aria-describedby"];
  const mergedDescribedBy = open ? [existingDescribedBy, id].filter(Boolean).join(" ") : existingDescribedBy;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      style: { position: "relative", display: "inline-flex" },
      onMouseEnter: () => setOpen(true),
      onMouseLeave: () => setOpen(false),
      onFocus: () => setOpen(true),
      onBlur: () => setOpen(false),
      children: [
        React.cloneElement(children, {
          "aria-describedby": mergedDescribedBy
        }),
        /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(
          motion.span,
          {
            id,
            role: "tooltip",
            initial: { opacity: 0, y: 4, scale: 0.95 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 2 },
            transition: { duration: 0.14 },
            style: {
              position: "absolute",
              bottom: "calc(100% + 6px)",
              left: "50%",
              transform: "translateX(-50%)",
              whiteSpace: "nowrap",
              padding: "6px 12px",
              borderRadius: 10,
              background: "var(--ek-color-inverse-surface)",
              color: "var(--ek-color-inverse-on-surface)",
              fontSize: "0.75rem",
              fontWeight: 500,
              zIndex: 80,
              boxShadow: "0 4px 12px rgba(0,0,0,0.22)"
            },
            children: content
          }
        ) })
      ]
    }
  );
}
function Popover({ trigger, ariaLabel = "Popover", children }) {
  const motionCtx = useExpressiveMotion();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const panelId = useId();
  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const origOnClick = trigger.props?.onClick;
  return /* @__PURE__ */ jsxs("div", { ref, style: { position: "relative", display: "inline-flex" }, children: [
    React.cloneElement(trigger, {
      "aria-expanded": open,
      "aria-haspopup": "dialog",
      "aria-controls": open ? panelId : void 0,
      onClick: (e) => {
        origOnClick?.(e);
        setOpen((v) => !v);
      }
    }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(
      motion.div,
      {
        id: panelId,
        role: "dialog",
        "aria-label": ariaLabel,
        initial: { opacity: 0, y: 6, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 4, scale: 0.96 },
        transition: motionCtx.getTransition("fastSpatial"),
        style: {
          position: "absolute",
          top: "calc(100% + 8px)",
          left: 0,
          minWidth: 240,
          padding: 16,
          borderRadius: "var(--ek-radius-card, 20px)",
          background: "var(--ek-color-surface-container-high)",
          color: "var(--ek-color-on-surface)",
          border: "1px solid var(--ek-color-outline-variant)",
          boxShadow: "0 12px 32px rgba(0,0,0,0.26)",
          zIndex: 70
        },
        children
      }
    ) })
  ] });
}

// src/actions.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var BUTTON_SIZE_STYLES = {
  xs: { minHeight: 36, paddingInline: 14, fontSize: "0.8125rem" },
  sm: { minHeight: 42, paddingInline: 18, fontSize: "0.875rem" },
  md: { minHeight: 48, paddingInline: 24, fontSize: "0.9375rem" },
  lg: { minHeight: 56, paddingInline: 28, fontSize: "1rem" }
};
function Button({
  variant = "filled",
  size = "md",
  shape = "pill",
  leadingIcon,
  trailingIcon,
  loading = false,
  fullWidth = false,
  disabled,
  children,
  onClick,
  className = "",
  style,
  type = "button",
  ...rest
}) {
  const motionCtx = useExpressiveMotion2();
  const isDisabled = disabled || loading;
  const handleClick = (e) => {
    if (isDisabled) return;
    motionCtx.haptics.perform(variant === "filled" ? "medium" : "selection");
    onClick?.(e);
  };
  return /* @__PURE__ */ jsxs2(
    motion2.button,
    {
      type,
      disabled: isDisabled,
      whileTap: !isDisabled && !motionCtx.isCalm ? { scale: 0.96 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: handleClick,
      className: `ek-btn ek-btn--${variant} ek-btn--press-morph ${className}`.trim(),
      style: {
        ...BUTTON_SIZE_STYLES[size],
        borderRadius: shape === "pill" ? "var(--ek-radius-full)" : "var(--ek-radius-large)",
        fontWeight: 600,
        width: fullWidth ? "100%" : void 0,
        ...style
      },
      ...rest,
      children: [
        loading ? /* @__PURE__ */ jsx2(LoadingIndicator, { size: 20, color: "currentColor" }) : leadingIcon && /* @__PURE__ */ jsx2("span", { style: { display: "inline-flex", alignItems: "center" }, children: leadingIcon }),
        children,
        !loading && trailingIcon && /* @__PURE__ */ jsx2("span", { style: { display: "inline-flex", alignItems: "center" }, children: trailingIcon })
      ]
    }
  );
}
function ExpressiveCtaButton({
  tonal = false,
  icon,
  children,
  ...rest
}) {
  return /* @__PURE__ */ jsx2(Button, { variant: tonal ? "tonal" : "filled", size: "lg", leadingIcon: icon, ...rest, children });
}
function IconButton({
  variant = "standard",
  size = "md",
  selected = false,
  label,
  disabled,
  onClick,
  children,
  className = "",
  style,
  type = "button",
  ...rest
}) {
  const motionCtx = useExpressiveMotion2();
  const px = size === "sm" ? 40 : size === "lg" ? 56 : 48;
  const colors = {
    standard: selected ? { background: "var(--ek-color-primary-container)", color: "var(--ek-color-on-primary-container)" } : { background: "transparent", color: "var(--ek-color-on-surface-variant)" },
    filled: selected ? { background: "var(--ek-color-primary)", color: "var(--ek-color-on-primary)" } : { background: "var(--ek-color-surface-container-highest)", color: "var(--ek-color-primary)" },
    tonal: selected ? { background: "var(--ek-color-secondary-container)", color: "var(--ek-color-on-secondary-container)" } : { background: "var(--ek-color-surface-container-high)", color: "var(--ek-color-on-surface-variant)" },
    outlined: selected ? {
      background: "var(--ek-color-inverse-surface)",
      color: "var(--ek-color-inverse-on-surface)",
      border: "1.5px solid transparent"
    } : {
      background: "transparent",
      color: "var(--ek-color-on-surface-variant)",
      border: "1.5px solid var(--ek-color-outline)"
    }
  };
  return /* @__PURE__ */ jsx2(
    motion2.button,
    {
      type,
      "aria-label": label,
      "aria-pressed": selected || void 0,
      title: label,
      disabled,
      whileTap: !disabled && !motionCtx.isCalm ? { scale: 0.9 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: (e) => {
        if (disabled) return;
        motionCtx.haptics.perform("selection");
        onClick?.(e);
      },
      className: `ek-icon-btn ${className}`.trim(),
      style: {
        width: px,
        height: px,
        borderRadius: selected ? "var(--ek-radius-large, 16px)" : "var(--ek-radius-full)",
        ...colors[variant],
        ...style
      },
      ...rest,
      children
    }
  );
}
function Fab({
  icon,
  label,
  extended = false,
  size = "md",
  tone = "primary",
  onClick,
  style,
  className = "",
  type = "button",
  ...rest
}) {
  const motionCtx = useExpressiveMotion2();
  const dim = size === "sm" ? 48 : size === "lg" ? 72 : 56;
  const radius = size === "sm" ? 14 : size === "lg" ? 24 : 18;
  const toneMap = {
    primary: { background: "var(--ek-color-primary-container)", color: "var(--ek-color-on-primary-container)" },
    secondary: { background: "var(--ek-color-secondary-container)", color: "var(--ek-color-on-secondary-container)" },
    tertiary: { background: "var(--ek-color-tertiary-container)", color: "var(--ek-color-on-tertiary-container)" },
    surface: { background: "var(--ek-color-surface-container-high)", color: "var(--ek-color-primary)" }
  };
  return /* @__PURE__ */ jsxs2(
    motion2.button,
    {
      type,
      "aria-label": extended ? void 0 : label,
      whileHover: !motionCtx.isCalm ? { scale: 1.04 } : void 0,
      whileTap: !motionCtx.isCalm ? { scale: 0.93 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: (e) => {
        motionCtx.haptics.perform("medium");
        onClick?.(e);
      },
      className: `ek-btn ${className}`.trim(),
      style: {
        height: dim,
        minWidth: dim,
        paddingInline: extended ? 20 : 0,
        borderRadius: radius,
        fontWeight: 600,
        boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
        ...toneMap[tone],
        ...style
      },
      ...rest,
      children: [
        icon,
        extended && /* @__PURE__ */ jsx2("span", { children: label })
      ]
    }
  );
}
function SplitButton({
  label,
  icon,
  onClick,
  options,
  variant = "filled",
  disabled = false
}) {
  const motionCtx = useExpressiveMotion2();
  const [open, setOpen] = useState2(false);
  const wrapRef = useRef2(null);
  useEffect2(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const cls = `ek-btn ek-btn--${variant}`;
  return /* @__PURE__ */ jsxs2("div", { ref: wrapRef, style: { position: "relative", display: "inline-flex", gap: 2 }, children: [
    /* @__PURE__ */ jsxs2(
      motion2.button,
      {
        type: "button",
        disabled,
        whileTap: !disabled && !motionCtx.isCalm ? { scale: 0.97 } : void 0,
        transition: motionCtx.getTransition("fastSpatial"),
        onClick: () => {
          motionCtx.haptics.perform("medium");
          onClick();
        },
        className: cls,
        style: {
          minHeight: 48,
          paddingInline: "20px 16px",
          fontWeight: 600,
          borderRadius: "24px 6px 6px 24px"
        },
        children: [
          icon,
          /* @__PURE__ */ jsx2("span", { children: label })
        ]
      }
    ),
    /* @__PURE__ */ jsx2(
      motion2.button,
      {
        type: "button",
        disabled,
        "aria-label": `More ${label} options`,
        "aria-expanded": open,
        "aria-haspopup": "menu",
        whileTap: !disabled && !motionCtx.isCalm ? { scale: 0.94 } : void 0,
        transition: motionCtx.getTransition("fastSpatial"),
        onClick: () => {
          motionCtx.haptics.perform("selection");
          setOpen((v) => !v);
        },
        className: cls,
        style: {
          minHeight: 48,
          width: 48,
          borderRadius: open ? "24px" : "6px 24px 24px 6px"
        },
        children: /* @__PURE__ */ jsx2(
          motion2.span,
          {
            animate: { rotate: open ? 180 : 0 },
            transition: motionCtx.getTransition("fastSpatial"),
            style: { display: "inline-flex" },
            children: /* @__PURE__ */ jsx2(ChevronDown, { size: 18 })
          }
        )
      }
    ),
    /* @__PURE__ */ jsx2(AnimatePresence2, { children: open && /* @__PURE__ */ jsx2(
      motion2.div,
      {
        role: "menu",
        initial: { opacity: 0, y: -6, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -4, scale: 0.96 },
        transition: motionCtx.getTransition("fastSpatial"),
        style: {
          position: "absolute",
          top: "calc(100% + 8px)",
          right: 0,
          minWidth: 200,
          padding: 6,
          borderRadius: "var(--ek-radius-large, 16px)",
          background: "var(--ek-color-surface-container-high)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.24)",
          border: "1px solid var(--ek-color-outline-variant)",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          gap: 2
        },
        children: options.map((opt) => /* @__PURE__ */ jsxs2(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: () => {
              motionCtx.haptics.perform("selection");
              opt.onSelect();
              setOpen(false);
            },
            className: "ek-btn ek-btn--text",
            style: {
              justifyContent: "flex-start",
              minHeight: 42,
              paddingInline: 12,
              borderRadius: 12,
              color: "var(--ek-color-on-surface)",
              fontWeight: 500
            },
            children: [
              opt.icon,
              /* @__PURE__ */ jsx2("span", { children: opt.label })
            ]
          },
          opt.id
        ))
      }
    ) })
  ] });
}
function ExpressiveToggleChoice({
  checked,
  label,
  icon,
  onCheckedChange,
  disabled = false
}) {
  const motionCtx = useExpressiveMotion2();
  const { isWide } = useWindowWidthClass();
  return /* @__PURE__ */ jsxs2(
    motion2.button,
    {
      type: "button",
      role: "checkbox",
      "aria-checked": checked,
      disabled,
      whileTap: !disabled && !motionCtx.isCalm ? { scale: 0.95 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: () => {
        if (disabled) return;
        motionCtx.haptics.perform("selection");
        onCheckedChange(!checked);
      },
      className: "ek-toggle-choice",
      style: {
        minHeight: isWide ? 48 : 42,
        paddingInline: isWide ? 20 : 16,
        borderRadius: checked ? "var(--ek-radius-large, 16px)" : "var(--ek-radius-full)",
        background: checked ? "var(--ek-color-secondary-container)" : "var(--ek-color-surface-container-high)",
        color: checked ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)",
        fontWeight: checked ? 600 : 500,
        fontSize: isWide ? "0.9375rem" : "0.875rem",
        border: checked ? "1.5px solid transparent" : "1.5px solid var(--ek-color-outline-variant)"
      },
      children: [
        checked ? /* @__PURE__ */ jsx2(Check, { size: isWide ? 20 : 16 }) : icon,
        /* @__PURE__ */ jsx2("span", { children: label })
      ]
    }
  );
}
function ButtonGroup({
  options,
  value,
  onChange,
  ariaLabel
}) {
  const motionCtx = useExpressiveMotion2();
  const btnRefs = useRef2([]);
  return /* @__PURE__ */ jsx2(
    "div",
    {
      role: "radiogroup",
      "aria-label": ariaLabel,
      style: { display: "inline-flex", flexWrap: "wrap", gap: 2 },
      children: options.map((opt, idx) => {
        const selected = opt.value === value;
        const radius = selected ? "9999px" : segmentedHorizontalRadius(idx, options.length, 24, 6);
        return /* @__PURE__ */ jsxs2(
          motion2.button,
          {
            ref: (el) => {
              btnRefs.current[idx] = el;
            },
            type: "button",
            role: "radio",
            "aria-checked": selected,
            tabIndex: selected ? 0 : -1,
            whileTap: !motionCtx.isCalm ? { scale: 0.96 } : void 0,
            transition: motionCtx.getTransition("fastSpatial"),
            onClick: (e) => {
              motionCtx.haptics.perform("selection");
              onChange(opt.value, e);
            },
            onKeyDown: (e) => {
              let nextIdx = -1;
              if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % options.length;
              else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + options.length) % options.length;
              if (nextIdx >= 0) {
                e.preventDefault();
                const targetBtn = btnRefs.current[nextIdx];
                targetBtn?.focus();
                onChange(options[nextIdx].value, e);
              }
            },
            className: "ek-btn",
            style: {
              minHeight: 42,
              paddingInline: 16,
              borderRadius: radius,
              background: selected ? "var(--ek-color-primary)" : "var(--ek-color-surface-container-high)",
              color: selected ? "var(--ek-color-on-primary)" : "var(--ek-color-on-surface)",
              fontWeight: selected ? 600 : 500,
              fontSize: "0.875rem"
            },
            children: [
              opt.icon,
              /* @__PURE__ */ jsx2("span", { children: opt.label })
            ]
          },
          opt.value
        );
      })
    }
  );
}
function SegmentedControl({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel
}) {
  const motionCtx = useExpressiveMotion2();
  const autoId = useId2();
  const resolvedLayoutId = layoutId ?? `ek-seg-${autoId}`;
  const btnRefs = useRef2([]);
  return /* @__PURE__ */ jsx2(
    "div",
    {
      role: "radiogroup",
      "aria-label": ariaLabel,
      style: {
        display: "inline-flex",
        padding: 4,
        borderRadius: "var(--ek-radius-full)",
        background: "var(--ek-color-surface-container-highest)",
        gap: 2
      },
      children: options.map((opt, idx) => {
        const active = opt.value === value;
        return /* @__PURE__ */ jsxs2(
          "button",
          {
            ref: (el) => {
              btnRefs.current[idx] = el;
            },
            type: "button",
            role: "radio",
            "aria-checked": active,
            tabIndex: active ? 0 : -1,
            onClick: (e) => {
              motionCtx.haptics.perform("selection");
              onChange(opt.value, e);
            },
            onKeyDown: (e) => {
              let nextIdx = -1;
              if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % options.length;
              else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + options.length) % options.length;
              if (nextIdx >= 0) {
                e.preventDefault();
                btnRefs.current[nextIdx]?.focus();
                onChange(options[nextIdx].value, e);
              }
            },
            className: "ek-btn",
            style: {
              position: "relative",
              minHeight: 38,
              paddingInline: 16,
              borderRadius: "var(--ek-radius-full)",
              background: "transparent",
              color: active ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)",
              fontWeight: active ? 600 : 500,
              fontSize: "0.875rem"
            },
            children: [
              active && /* @__PURE__ */ jsx2(
                motion2.span,
                {
                  layoutId: resolvedLayoutId,
                  transition: motionCtx.getTransition("defaultSpatial"),
                  style: {
                    position: "absolute",
                    inset: 0,
                    borderRadius: "inherit",
                    background: "var(--ek-color-secondary-container)",
                    zIndex: 0
                  }
                }
              ),
              /* @__PURE__ */ jsxs2("span", { style: { position: "relative", zIndex: 1, display: "inline-flex", alignItems: "center", gap: 6 }, children: [
                opt.icon,
                opt.label
              ] })
            ]
          },
          opt.value
        );
      })
    }
  );
}

// src/navigation.tsx
import { useEffect as useEffect3, useId as useId3, useRef as useRef3, useState as useState4 } from "react";
import { motion as motion4 } from "motion/react";
import { ChevronRight } from "lucide-react";
import { useExpressiveMotion as useExpressiveMotion4 } from "@expressive-kit/motion";
import { useWindowWidthClass as useWindowWidthClass2 } from "@expressive-kit/adaptive";
import { getExpressiveShape as getExpressiveShape3, shapeToSvgPath as shapeToSvgPath3 } from "@expressive-kit/shapes";

// src/content.tsx
import { useMemo as useMemo2, useState as useState3 } from "react";
import { AnimatePresence as AnimatePresence3, motion as motion3 } from "motion/react";
import { ArrowRight, ChevronDown as ChevronDown2, ArrowUpDown, X as X2 } from "lucide-react";
import { tonalPair } from "@expressive-kit/color";
import {
  getExpressiveShape as getExpressiveShape2,
  segmentedVerticalRadius,
  shapeToSvgPath as shapeToSvgPath2
} from "@expressive-kit/shapes";
import { useExpressiveMotion as useExpressiveMotion3 } from "@expressive-kit/motion";
import { useExpressiveTheme } from "@expressive-kit/theme";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function Card({
  variant = "filled",
  interactive = false,
  padding = 20,
  className = "",
  style,
  children,
  onClick,
  ...rest
}) {
  const motionCtx = useExpressiveMotion3();
  const canAnimate = interactive && !motionCtx.isCalm;
  const clickable = Boolean(interactive || onClick);
  return /* @__PURE__ */ jsx3(
    motion3.div,
    {
      role: clickable ? "button" : void 0,
      tabIndex: clickable ? 0 : void 0,
      whileHover: canAnimate ? { scale: 1.012 } : void 0,
      whileTap: canAnimate ? { scale: 0.975 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: (e) => {
        if (interactive) motionCtx.haptics.perform("selection");
        onClick?.(e);
      },
      onKeyDown: (e) => {
        if (clickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          if (interactive) motionCtx.haptics.perform("selection");
          onClick?.(e);
        }
      },
      className: `ek-card ek-card--${variant} ${className}`.trim(),
      style: {
        padding: typeof padding === "number" ? `${padding}px` : padding,
        cursor: clickable ? "pointer" : void 0,
        ...style
      },
      ...rest,
      children
    }
  );
}
function SegmentedListCard({
  index,
  count,
  selected = false,
  outerRadius = 20,
  innerRadius = 4,
  onClick,
  children,
  className = "",
  style
}) {
  const motionCtx = useExpressiveMotion3();
  const radius = selected ? `${outerRadius}px` : segmentedVerticalRadius(index, count, outerRadius, innerRadius);
  return /* @__PURE__ */ jsx3(
    motion3.div,
    {
      role: onClick ? "button" : void 0,
      tabIndex: onClick ? 0 : void 0,
      "aria-pressed": onClick ? selected : void 0,
      whileTap: onClick && !motionCtx.isCalm ? { scale: 0.985 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      onClick: () => {
        if (onClick) {
          motionCtx.haptics.perform("selection");
          onClick();
        }
      },
      onKeyDown: (e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          motionCtx.haptics.perform("selection");
          onClick();
        }
      },
      className: `ek-oled-border ${className}`.trim(),
      style: {
        borderRadius: radius,
        marginBottom: index < count - 1 ? 2 : 0,
        padding: "14px 18px",
        background: selected ? "var(--ek-color-secondary-container)" : "var(--ek-color-surface-container-low)",
        color: selected ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface)",
        cursor: onClick ? "pointer" : void 0,
        transition: "border-radius var(--ek-motion-fast-spatial-duration, 260ms) var(--ek-motion-fast-spatial-easing, ease), background-color 160ms ease",
        ...style
      },
      children
    }
  );
}
function List({ children, style }) {
  return /* @__PURE__ */ jsx3("div", { role: "list", style: { display: "flex", flexDirection: "column", ...style }, children });
}
function ListItem({ headline, supportingText, leading, trailing, onClick }) {
  return /* @__PURE__ */ jsxs3(
    "div",
    {
      role: onClick ? "button" : "listitem",
      tabIndex: onClick ? 0 : void 0,
      onClick,
      onKeyDown: (e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      },
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14,
        minHeight: 56,
        padding: "10px 4px",
        cursor: onClick ? "pointer" : void 0
      },
      children: [
        leading && /* @__PURE__ */ jsx3("div", { style: { flexShrink: 0, display: "flex" }, children: leading }),
        /* @__PURE__ */ jsxs3("div", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx3("div", { className: "ek-title-medium", style: { color: "var(--ek-color-on-surface)" }, children: headline }),
          supportingText && /* @__PURE__ */ jsx3("div", { className: "ek-body-small", style: { color: "var(--ek-color-on-surface-variant)", marginTop: 2 }, children: supportingText })
        ] }),
        trailing && /* @__PURE__ */ jsx3("div", { style: { flexShrink: 0, display: "flex", alignItems: "center" }, children: trailing })
      ]
    }
  );
}
function Divider({ inset = false }) {
  return /* @__PURE__ */ jsx3(
    "hr",
    {
      style: {
        border: "none",
        height: 1,
        margin: inset ? "8px 16px" : "8px 0",
        background: "var(--ek-color-outline-variant)",
        opacity: 0.7
      }
    }
  );
}
function Chip({ label, selected = false, icon, onClick, onRemove }) {
  const motionCtx = useExpressiveMotion3();
  return /* @__PURE__ */ jsxs3(
    motion3.div,
    {
      whileTap: onClick && !motionCtx.isCalm ? { scale: 0.94 } : void 0,
      transition: motionCtx.getTransition("fastSpatial"),
      style: {
        display: "inline-flex",
        alignItems: "center",
        minHeight: 36,
        borderRadius: selected ? 10 : 9999,
        background: selected ? "var(--ek-color-secondary-container)" : "transparent",
        color: selected ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)",
        border: selected ? "1px solid transparent" : "1px solid var(--ek-color-outline)",
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsxs3(
          "button",
          {
            type: "button",
            onClick,
            "aria-pressed": onClick ? selected : void 0,
            className: "ek-chip",
            style: {
              minHeight: 34,
              paddingInline: onRemove ? "12px 6px" : "12px",
              background: "transparent",
              color: "inherit",
              fontSize: "0.8125rem",
              fontWeight: selected ? 600 : 500
            },
            children: [
              icon,
              /* @__PURE__ */ jsx3("span", { children: label })
            ]
          }
        ),
        onRemove && /* @__PURE__ */ jsx3(
          "button",
          {
            type: "button",
            "aria-label": `Remove ${label}`,
            onClick: onRemove,
            className: "ek-chip",
            style: {
              minHeight: 34,
              width: 30,
              padding: 0,
              background: "transparent",
              color: "inherit"
            },
            children: /* @__PURE__ */ jsx3(X2, { size: 14 })
          }
        )
      ]
    }
  );
}
function Badge({
  count,
  label,
  tone = "error"
}) {
  const styles = {
    error: { background: "var(--ek-color-error)", color: "var(--ek-color-on-error)" },
    primary: { background: "var(--ek-color-primary)", color: "var(--ek-color-on-primary)" },
    tertiary: { background: "var(--ek-color-tertiary)", color: "var(--ek-color-on-tertiary)" }
  }[tone];
  const text = label ?? (count !== void 0 ? count > 99 ? "99+" : String(count) : "");
  return /* @__PURE__ */ jsx3(
    "span",
    {
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: text ? 20 : 10,
        height: text ? 20 : 10,
        paddingInline: text ? 6 : 0,
        borderRadius: 9999,
        fontSize: "0.6875rem",
        fontWeight: 700,
        ...styles
      },
      children: text
    }
  );
}
function TonalIconBadge({
  icon,
  accentColor,
  size = 42,
  shape = "circle"
}) {
  const { isLight } = useExpressiveTheme();
  const pair = useMemo2(() => tonalPair(accentColor, isLight), [accentColor, isLight]);
  const d = useMemo2(() => shapeToSvgPath2(getExpressiveShape2(shape), 100, 100), [shape]);
  return /* @__PURE__ */ jsxs3(
    "div",
    {
      style: {
        position: "relative",
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0
      },
      children: [
        /* @__PURE__ */ jsx3("svg", { viewBox: "0 0 100 100", width: size, height: size, "aria-hidden": "true", style: { position: "absolute", inset: 0 }, children: /* @__PURE__ */ jsx3("path", { d, fill: pair.container }) }),
        /* @__PURE__ */ jsx3("span", { style: { position: "relative", zIndex: 1, color: pair.onContainer, display: "inline-flex" }, children: icon })
      ]
    }
  );
}
function Avatar({ name, src, size = 44, shape = "squircle", accentColor = "#4F52D6" }) {
  const { isLight } = useExpressiveTheme();
  const pair = useMemo2(() => tonalPair(accentColor, isLight), [accentColor, isLight]);
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const d = useMemo2(() => shapeToSvgPath2(getExpressiveShape2(shape), size, size), [shape, size]);
  const clipPath = `path("${d}")`;
  return /* @__PURE__ */ jsx3(
    "div",
    {
      "aria-label": name,
      style: {
        width: size,
        height: size,
        clipPath,
        background: pair.container,
        color: pair.onContainer,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: Math.round(size * 0.36),
        overflow: "hidden",
        flexShrink: 0
      },
      children: src ? /* @__PURE__ */ jsx3("img", { src, alt: name, style: { width: "100%", height: "100%", objectFit: "cover" } }) : initials
    }
  );
}
function Accordion({ items }) {
  const motionCtx = useExpressiveMotion3();
  const [openId, setOpenId] = useState3(items[0]?.id ?? null);
  return /* @__PURE__ */ jsx3("div", { style: { display: "flex", flexDirection: "column", gap: 2 }, children: items.map((item, idx) => {
    const isOpen = openId === item.id;
    return /* @__PURE__ */ jsxs3(
      "div",
      {
        style: {
          borderRadius: isOpen ? 20 : segmentedVerticalRadius(idx, items.length, 20, 4),
          background: "var(--ek-color-surface-container-low)",
          overflow: "hidden",
          transition: "border-radius 220ms ease"
        },
        children: [
          /* @__PURE__ */ jsxs3(
            "button",
            {
              type: "button",
              "aria-expanded": isOpen,
              onClick: () => {
                motionCtx.haptics.perform("selection");
                setOpenId(isOpen ? null : item.id);
              },
              style: {
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px",
                border: "none",
                background: "transparent",
                color: "var(--ek-color-on-surface)",
                cursor: "pointer",
                textAlign: "left"
              },
              children: [
                /* @__PURE__ */ jsx3("span", { className: "ek-title-medium-emphasized", children: item.title }),
                /* @__PURE__ */ jsx3(
                  motion3.span,
                  {
                    animate: { rotate: isOpen ? 180 : 0 },
                    transition: motionCtx.getTransition("fastSpatial"),
                    style: { display: "inline-flex", color: "var(--ek-color-on-surface-variant)" },
                    children: /* @__PURE__ */ jsx3(ChevronDown2, { size: 18 })
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx3(AnimatePresence3, { initial: false, children: isOpen && /* @__PURE__ */ jsx3(
            motion3.div,
            {
              initial: { height: 0, opacity: 0 },
              animate: { height: "auto", opacity: 1 },
              exit: { height: 0, opacity: 0 },
              transition: motionCtx.getTransition("defaultSpatial"),
              style: { overflow: "hidden" },
              children: /* @__PURE__ */ jsx3("div", { className: "ek-body-medium", style: { padding: "0 20px 18px", color: "var(--ek-color-on-surface-variant)" }, children: item.content })
            }
          ) })
        ]
      },
      item.id
    );
  }) });
}
function DataTable({ columns, rows, caption }) {
  const [sortKey, setSortKey] = useState3(null);
  const [sortAsc, setSortAsc] = useState3(true);
  const sorted = useMemo2(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === bv) return 0;
      const cmp = String(av).localeCompare(String(bv), void 0, { numeric: true });
      return sortAsc ? cmp : -cmp;
    });
  }, [rows, sortKey, sortAsc]);
  const toggleSort = (key) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };
  return /* @__PURE__ */ jsx3("div", { className: "ek-table-wrap", children: /* @__PURE__ */ jsxs3("table", { className: "ek-table", children: [
    caption && /* @__PURE__ */ jsx3("caption", { className: "ek-sr-only", children: caption }),
    /* @__PURE__ */ jsx3("thead", { children: /* @__PURE__ */ jsx3("tr", { children: columns.map((col) => /* @__PURE__ */ jsx3(
      "th",
      {
        scope: "col",
        "aria-sort": col.sortable ? sortKey === col.key ? sortAsc ? "ascending" : "descending" : "none" : void 0,
        children: col.sortable ? /* @__PURE__ */ jsxs3(
          "button",
          {
            type: "button",
            onClick: () => toggleSort(col.key),
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              border: "none",
              background: "transparent",
              color: "inherit",
              font: "inherit",
              cursor: "pointer",
              padding: 0
            },
            children: [
              /* @__PURE__ */ jsx3("span", { children: col.header }),
              /* @__PURE__ */ jsx3(ArrowUpDown, { size: 14, opacity: sortKey === col.key ? 1 : 0.45 })
            ]
          }
        ) : col.header
      },
      col.key
    )) }) }),
    /* @__PURE__ */ jsx3("tbody", { children: sorted.map((row) => /* @__PURE__ */ jsx3("tr", { children: columns.map((col) => /* @__PURE__ */ jsx3("td", { children: col.render ? col.render(row) : String(row[col.key] ?? "") }, col.key)) }, row.id)) })
  ] }) });
}
function ExpressiveSectionHeader({
  title,
  subtitle,
  onSeeAll,
  seeAllLabel = "See all",
  trailing
}) {
  const motionCtx = useExpressiveMotion3();
  return /* @__PURE__ */ jsxs3("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }, children: [
    /* @__PURE__ */ jsxs3("div", { children: [
      /* @__PURE__ */ jsx3("h2", { className: "ek-title-large-emphasized", style: { margin: 0, color: "var(--ek-color-on-surface)" }, children: title }),
      subtitle && /* @__PURE__ */ jsx3("div", { className: "ek-body-small", style: { color: "var(--ek-color-on-surface-variant)", marginTop: 2 }, children: subtitle })
    ] }),
    /* @__PURE__ */ jsxs3("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
      trailing,
      onSeeAll && /* @__PURE__ */ jsx3(
        "button",
        {
          type: "button",
          "aria-label": seeAllLabel,
          onClick: () => {
            motionCtx.haptics.perform("light");
            onSeeAll();
          },
          className: "ek-icon-btn",
          style: {
            width: 40,
            height: 40,
            borderRadius: 9999,
            background: "var(--ek-color-secondary-container)",
            color: "var(--ek-color-on-secondary-container)"
          },
          children: /* @__PURE__ */ jsx3(ArrowRight, { size: 18 })
        }
      )
    ] })
  ] });
}

// src/navigation.tsx
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
var DEFAULT_DOCK_SHAPES = [
  "cookie9",
  "clover4",
  "sunny",
  "flower",
  "gem",
  "softBurst"
];
function FloatingExpressiveDock({
  destinations,
  selectedId,
  onSelect,
  styleVariant = "pill",
  visible = true,
  layoutId
}) {
  const motionCtx = useExpressiveMotion4();
  const autoId = useId3();
  const resolvedLayoutId = layoutId ?? `ek-dock-${autoId}`;
  const tight = destinations.length >= 6;
  return /* @__PURE__ */ jsx4(
    motion4.nav,
    {
      "aria-label": "Primary navigation",
      "aria-hidden": !visible || void 0,
      initial: false,
      animate: {
        y: visible ? 0 : 96,
        opacity: visible ? 1 : 0
      },
      transition: motionCtx.getTransition("defaultSpatial"),
      className: "ek-dock",
      style: {
        pointerEvents: visible ? "auto" : "none",
        maxWidth: "calc(100vw - 24px)",
        overflowX: "auto"
      },
      children: destinations.map((dest, idx) => {
        const selected = dest.id === selectedId;
        const shapeName = dest.shape ?? DEFAULT_DOCK_SHAPES[idx % DEFAULT_DOCK_SHAPES.length];
        const shapePath = styleVariant === "shapes" ? shapeToSvgPath3(getExpressiveShape3(shapeName), 100, 100) : null;
        return /* @__PURE__ */ jsxs4(
          "button",
          {
            type: "button",
            tabIndex: visible ? 0 : -1,
            "aria-current": selected ? "page" : void 0,
            "aria-label": dest.label,
            onClick: () => {
              motionCtx.haptics.perform("selection");
              onSelect(dest.id);
            },
            className: "ek-dock-item",
            style: {
              position: "relative",
              minHeight: styleVariant === "labels" ? 52 : 46,
              minWidth: selected && styleVariant === "pill" ? "auto" : tight ? 44 : 52,
              flexShrink: 0,
              padding: styleVariant === "pill" ? selected ? "0 14px" : "0 10px" : styleVariant === "labels" ? "6px 10px" : "0 10px",
              flexDirection: styleVariant === "labels" ? "column" : "row",
              gap: styleVariant === "labels" ? 2 : 6,
              borderRadius: "var(--ek-radius-full)",
              background: "transparent",
              color: selected ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)"
            },
            children: [
              selected && styleVariant !== "shapes" && /* @__PURE__ */ jsx4(
                motion4.span,
                {
                  layoutId: resolvedLayoutId,
                  transition: motionCtx.getTransition("defaultSpatial"),
                  style: {
                    position: "absolute",
                    inset: styleVariant === "toolbar" ? "2px" : 0,
                    borderRadius: styleVariant === "toolbar" ? 16 : 9999,
                    background: "var(--ek-color-secondary-container)",
                    zIndex: 0
                  }
                }
              ),
              selected && styleVariant === "shapes" && shapePath && /* @__PURE__ */ jsx4(
                motion4.svg,
                {
                  layoutId: resolvedLayoutId,
                  viewBox: "0 0 100 100",
                  width: 44,
                  height: 44,
                  "aria-hidden": "true",
                  transition: motionCtx.getTransition("fastSpatial"),
                  style: { position: "absolute", zIndex: 0 },
                  children: /* @__PURE__ */ jsx4("path", { d: shapePath, fill: "var(--ek-color-secondary-container)" })
                }
              ),
              /* @__PURE__ */ jsxs4(
                motion4.span,
                {
                  initial: selected && !motionCtx.isCalm ? { scale: 0.72 } : false,
                  animate: { scale: 1 },
                  transition: motionCtx.getTransition("fastSpatial"),
                  style: { position: "relative", zIndex: 1, display: "inline-flex", alignItems: "center" },
                  children: [
                    dest.icon,
                    dest.badgeCount !== void 0 && dest.badgeCount > 0 && /* @__PURE__ */ jsx4("span", { style: { position: "absolute", top: -7, right: -9 }, children: /* @__PURE__ */ jsx4(Badge, { count: dest.badgeCount }) })
                  ]
                },
                `${dest.id}-${selected ? "on" : "off"}`
              ),
              (styleVariant === "labels" || styleVariant === "pill" && selected) && /* @__PURE__ */ jsx4(
                "span",
                {
                  className: "ek-label-medium",
                  style: {
                    position: "relative",
                    zIndex: 1,
                    fontWeight: selected ? 700 : 500,
                    whiteSpace: "nowrap"
                  },
                  children: dest.label
                }
              )
            ]
          },
          dest.id
        );
      })
    }
  );
}
function NavigationBar({
  destinations,
  selectedId,
  onSelect
}) {
  const motionCtx = useExpressiveMotion4();
  return /* @__PURE__ */ jsx4(
    "nav",
    {
      "aria-label": "Bottom navigation",
      style: {
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        padding: "8px 12px",
        background: "var(--ek-color-surface-container)",
        borderTop: "1px solid var(--ek-color-outline-variant)"
      },
      children: destinations.map((d) => {
        const active = d.id === selectedId;
        return /* @__PURE__ */ jsxs4(
          "button",
          {
            type: "button",
            "aria-current": active ? "page" : void 0,
            onClick: () => {
              motionCtx.haptics.perform("selection");
              onSelect(d.id);
            },
            className: "ek-nav-item",
            style: {
              flexDirection: "column",
              gap: 4,
              padding: "6px 14px",
              borderRadius: 16,
              background: active ? "var(--ek-color-secondary-container)" : "transparent",
              color: active ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)"
            },
            children: [
              d.icon,
              /* @__PURE__ */ jsx4("span", { className: "ek-label-small", children: d.label })
            ]
          },
          d.id
        );
      })
    }
  );
}
function NavigationRail({
  destinations,
  selectedId,
  onSelect,
  header,
  footer
}) {
  const motionCtx = useExpressiveMotion4();
  return /* @__PURE__ */ jsxs4(
    "aside",
    {
      "aria-label": "Navigation rail",
      style: {
        width: 84,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "16px 8px",
        gap: 8,
        background: "var(--ek-color-surface-container-low)",
        borderRight: "1px solid var(--ek-color-outline-variant)",
        position: "sticky",
        top: 0,
        height: "100dvh"
      },
      children: [
        header && /* @__PURE__ */ jsx4("div", { style: { marginBottom: 10 }, children: header }),
        /* @__PURE__ */ jsx4("nav", { style: { display: "flex", flexDirection: "column", gap: 8, flex: 1, width: "100%", alignItems: "center" }, children: destinations.map((d) => {
          const active = d.id === selectedId;
          return /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              "aria-current": active ? "page" : void 0,
              onClick: () => {
                motionCtx.haptics.perform("selection");
                onSelect(d.id);
              },
              className: "ek-nav-item",
              style: {
                width: 64,
                minHeight: 54,
                flexDirection: "column",
                gap: 4,
                borderRadius: 18,
                background: active ? "var(--ek-color-secondary-container)" : "transparent",
                color: active ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)"
              },
              children: [
                d.icon,
                /* @__PURE__ */ jsx4("span", { className: "ek-label-small", style: { fontWeight: active ? 700 : 500 }, children: d.label })
              ]
            },
            d.id
          );
        }) }),
        footer && /* @__PURE__ */ jsx4("div", { children: footer })
      ]
    }
  );
}
function NavigationDrawer({
  destinations,
  selectedId,
  onSelect,
  header,
  footer,
  width = 264
}) {
  const motionCtx = useExpressiveMotion4();
  return /* @__PURE__ */ jsxs4(
    "aside",
    {
      "aria-label": "Navigation drawer",
      style: {
        width,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        padding: "18px 14px",
        gap: 6,
        background: "var(--ek-color-surface-container-low)",
        borderRight: "1px solid var(--ek-color-outline-variant)",
        position: "sticky",
        top: 0,
        height: "100dvh",
        overflowY: "auto"
      },
      children: [
        header && /* @__PURE__ */ jsx4("div", { style: { padding: "4px 8px 16px" }, children: header }),
        /* @__PURE__ */ jsx4("nav", { style: { display: "flex", flexDirection: "column", gap: 4, flex: 1 }, children: destinations.map((d) => {
          const active = d.id === selectedId;
          return /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              "aria-current": active ? "page" : void 0,
              onClick: () => {
                motionCtx.haptics.perform("selection");
                onSelect(d.id);
              },
              className: "ek-nav-item",
              style: {
                width: "100%",
                minHeight: 48,
                justifyContent: "flex-start",
                padding: "0 16px",
                gap: 12,
                borderRadius: "var(--ek-radius-full)",
                background: active ? "var(--ek-color-secondary-container)" : "transparent",
                color: active ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface-variant)",
                fontWeight: active ? 700 : 500
              },
              children: [
                d.icon,
                /* @__PURE__ */ jsx4("span", { className: "ek-label-large", style: { flex: 1, textAlign: "left" }, children: d.label }),
                d.badgeCount !== void 0 && d.badgeCount > 0 && /* @__PURE__ */ jsx4(Badge, { count: d.badgeCount, tone: "primary" })
              ]
            },
            d.id
          );
        }) }),
        footer && /* @__PURE__ */ jsx4("div", { style: { paddingTop: 12 }, children: footer })
      ]
    }
  );
}
function AdaptiveNavigationScaffold({
  destinations,
  selectedId,
  onSelect,
  dockStyle = "pill",
  hideDockOnScroll = true,
  header,
  railHeader,
  footer,
  children
}) {
  const { isCompact, isMedium } = useWindowWidthClass2();
  const [dockVisible, setDockVisible] = useState4(true);
  const lastScrollY = useRef3(0);
  useEffect3(() => {
    if (!isCompact || !hideDockOnScroll) {
      setDockVisible(true);
      return;
    }
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY.current;
      if (dy > 10 && y > 80) setDockVisible(false);
      else if (dy < -8 || y <= 40) setDockVisible(true);
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isCompact, hideDockOnScroll]);
  return /* @__PURE__ */ jsxs4("div", { style: { display: "flex", minHeight: "100dvh", width: "100%" }, children: [
    !isCompact && isMedium && /* @__PURE__ */ jsx4(
      NavigationRail,
      {
        destinations,
        selectedId,
        onSelect,
        header: railHeader ?? header,
        footer
      }
    ),
    !isCompact && !isMedium && /* @__PURE__ */ jsx4(
      NavigationDrawer,
      {
        destinations,
        selectedId,
        onSelect,
        header,
        footer
      }
    ),
    /* @__PURE__ */ jsx4(
      "main",
      {
        style: {
          flex: 1,
          minWidth: 0,
          paddingBottom: isCompact ? 104 : 32
        },
        children
      }
    ),
    isCompact && /* @__PURE__ */ jsx4(
      "div",
      {
        style: {
          position: "fixed",
          bottom: 16,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 900,
          pointerEvents: "none"
        },
        children: /* @__PURE__ */ jsx4(
          FloatingExpressiveDock,
          {
            destinations,
            selectedId,
            onSelect,
            styleVariant: dockStyle,
            visible: dockVisible
          }
        )
      }
    )
  ] });
}
function FloatingToolbar({
  children,
  style
}) {
  return /* @__PURE__ */ jsx4(
    "div",
    {
      role: "toolbar",
      className: "ek-dock",
      style: {
        padding: "6px 10px",
        gap: 6,
        ...style
      },
      children
    }
  );
}
function Tabs({
  tabs,
  activeId,
  onChange,
  layoutId
}) {
  const motionCtx = useExpressiveMotion4();
  const autoId = useId3();
  const resolvedLayoutId = layoutId ?? `ek-tabs-${autoId}`;
  const tabRefs = useRef3([]);
  return /* @__PURE__ */ jsx4(
    "div",
    {
      role: "tablist",
      style: {
        display: "flex",
        gap: 4,
        borderBottom: "1px solid var(--ek-color-outline-variant)",
        overflowX: "auto"
      },
      children: tabs.map((tab, idx) => {
        const active = tab.id === activeId;
        return /* @__PURE__ */ jsxs4(
          "button",
          {
            ref: (el) => {
              tabRefs.current[idx] = el;
            },
            type: "button",
            role: "tab",
            "aria-selected": active,
            tabIndex: active ? 0 : -1,
            onClick: () => {
              motionCtx.haptics.perform("selection");
              onChange(tab.id);
            },
            onKeyDown: (e) => {
              let nextIdx = -1;
              if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
              else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
              else if (e.key === "Home") nextIdx = 0;
              else if (e.key === "End") nextIdx = tabs.length - 1;
              if (nextIdx >= 0) {
                e.preventDefault();
                tabRefs.current[nextIdx]?.focus();
                onChange(tabs[nextIdx].id);
              }
            },
            className: "ek-btn",
            style: {
              position: "relative",
              minHeight: 46,
              paddingInline: 18,
              borderRadius: "14px 14px 0 0",
              background: "transparent",
              color: active ? "var(--ek-color-primary)" : "var(--ek-color-on-surface-variant)",
              fontWeight: active ? 700 : 500,
              whiteSpace: "nowrap"
            },
            children: [
              tab.icon,
              /* @__PURE__ */ jsx4("span", { children: tab.label }),
              active && /* @__PURE__ */ jsx4(
                motion4.span,
                {
                  layoutId: resolvedLayoutId,
                  transition: motionCtx.getTransition("defaultSpatial"),
                  style: {
                    position: "absolute",
                    left: 12,
                    right: 12,
                    bottom: 0,
                    height: 3,
                    borderRadius: "3px 3px 0 0",
                    background: "var(--ek-color-primary)"
                  }
                }
              )
            ]
          },
          tab.id
        );
      })
    }
  );
}
function TopAppBar({
  title,
  subtitle,
  leading,
  actions
}) {
  return /* @__PURE__ */ jsxs4(
    "header",
    {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "16px 24px",
        background: "color-mix(in srgb, var(--ek-color-surface) 88%, transparent)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid color-mix(in srgb, var(--ek-color-outline-variant) 50%, transparent)",
        position: "sticky",
        top: 0,
        zIndex: 40
      },
      children: [
        /* @__PURE__ */ jsxs4("div", { style: { display: "flex", alignItems: "center", gap: 12, minWidth: 0 }, children: [
          leading,
          /* @__PURE__ */ jsxs4("div", { style: { minWidth: 0 }, children: [
            /* @__PURE__ */ jsx4("div", { className: "ek-title-large-emphasized", style: { margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }, children: title }),
            subtitle && /* @__PURE__ */ jsx4("div", { className: "ek-body-small", style: { color: "var(--ek-color-on-surface-variant)" }, children: subtitle })
          ] })
        ] }),
        actions && /* @__PURE__ */ jsx4("div", { style: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }, children: actions })
      ]
    }
  );
}
function Breadcrumbs({
  items
}) {
  return /* @__PURE__ */ jsx4("nav", { "aria-label": "Breadcrumb", children: /* @__PURE__ */ jsx4(
    "ol",
    {
      style: {
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 6,
        listStyle: "none",
        margin: 0,
        padding: 0
      },
      children: items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return /* @__PURE__ */ jsxs4("li", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          item.onClick && !isLast ? /* @__PURE__ */ jsx4(
            "button",
            {
              type: "button",
              onClick: item.onClick,
              className: "ek-label-medium",
              style: {
                border: "none",
                background: "transparent",
                color: "var(--ek-color-on-surface-variant)",
                cursor: "pointer",
                padding: "4px 6px",
                borderRadius: 8
              },
              children: item.label
            }
          ) : /* @__PURE__ */ jsx4(
            "span",
            {
              "aria-current": isLast ? "page" : void 0,
              className: "ek-label-medium",
              style: { color: isLast ? "var(--ek-color-on-surface)" : "var(--ek-color-on-surface-variant)", fontWeight: isLast ? 700 : 500 },
              children: item.label
            }
          ),
          !isLast && /* @__PURE__ */ jsx4(ChevronRight, { size: 14, style: { color: "var(--ek-color-outline)" } })
        ] }, item.label);
      })
    }
  ) });
}

// src/forms.tsx
import { useId as useId4, useMemo as useMemo3, useState as useState5 } from "react";
import { motion as motion5 } from "motion/react";
import { Check as Check2, Search, X as X3, ChevronDown as ChevronDown3, Calendar, Clock } from "lucide-react";
import { useExpressiveMotion as useExpressiveMotion5 } from "@expressive-kit/motion";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function TextField({
  label,
  variant = "filled",
  helperText,
  errorText,
  leadingIcon,
  trailingIcon,
  id: providedId,
  ...rest
}) {
  const autoId = useId4();
  const id = providedId ?? autoId;
  const descId = `${id}-desc`;
  return /* @__PURE__ */ jsxs5("div", { className: "ek-field-wrapper", children: [
    /* @__PURE__ */ jsx5("label", { htmlFor: id, className: "ek-label-large", style: { color: errorText ? "var(--ek-color-error)" : "var(--ek-color-on-surface-variant)" }, children: label }),
    /* @__PURE__ */ jsxs5(
      "div",
      {
        className: `ek-field-box ${variant === "outlined" ? "ek-field-box--outlined" : ""} ${errorText ? "ek-field-box--error" : ""}`.trim(),
        children: [
          leadingIcon && /* @__PURE__ */ jsx5("span", { style: { color: "var(--ek-color-on-surface-variant)", display: "inline-flex" }, children: leadingIcon }),
          /* @__PURE__ */ jsx5(
            "input",
            {
              id,
              "aria-invalid": Boolean(errorText) || void 0,
              "aria-describedby": errorText || helperText ? descId : void 0,
              className: "ek-field-input",
              ...rest
            }
          ),
          trailingIcon && /* @__PURE__ */ jsx5("span", { style: { color: "var(--ek-color-on-surface-variant)", display: "inline-flex" }, children: trailingIcon })
        ]
      }
    ),
    (errorText || helperText) && /* @__PURE__ */ jsx5(
      "span",
      {
        id: descId,
        className: "ek-body-small",
        style: { color: errorText ? "var(--ek-color-error)" : "var(--ek-color-on-surface-variant)" },
        children: errorText ?? helperText
      }
    )
  ] });
}
function SearchField({
  value,
  onChange,
  placeholder = "Search\u2026",
  ariaLabel = "Search"
}) {
  return /* @__PURE__ */ jsxs5(
    "div",
    {
      className: "ek-field-box",
      style: {
        borderRadius: "var(--ek-radius-full)",
        minHeight: 48,
        background: "var(--ek-color-surface-container-high)"
      },
      children: [
        /* @__PURE__ */ jsx5(Search, { size: 18, style: { color: "var(--ek-color-on-surface-variant)", flexShrink: 0 } }),
        /* @__PURE__ */ jsx5(
          "input",
          {
            type: "search",
            value,
            "aria-label": ariaLabel,
            onChange: (e) => onChange(e.target.value),
            placeholder,
            className: "ek-field-input",
            style: { padding: "10px 0" }
          }
        ),
        value && /* @__PURE__ */ jsx5(
          "button",
          {
            type: "button",
            "aria-label": "Clear search",
            onClick: () => onChange(""),
            className: "ek-icon-btn",
            style: { width: 32, height: 32, borderRadius: 9999, background: "transparent", color: "var(--ek-color-on-surface-variant)" },
            children: /* @__PURE__ */ jsx5(X3, { size: 16 })
          }
        )
      ]
    }
  );
}
function Select({ label, value, onChange, options }) {
  const id = useId4();
  return /* @__PURE__ */ jsxs5("div", { className: "ek-field-wrapper", children: [
    /* @__PURE__ */ jsx5("label", { htmlFor: id, className: "ek-label-large", style: { color: "var(--ek-color-on-surface-variant)" }, children: label }),
    /* @__PURE__ */ jsxs5("div", { className: "ek-field-box ek-field-box--outlined", style: { position: "relative" }, children: [
      /* @__PURE__ */ jsx5(
        "select",
        {
          id,
          value,
          onChange: (e) => onChange(e.target.value),
          className: "ek-field-input",
          style: {
            appearance: "none",
            WebkitAppearance: "none",
            MozAppearance: "none",
            backgroundImage: "none",
            cursor: "pointer",
            paddingRight: 28
          },
          children: options.map((o) => /* @__PURE__ */ jsx5("option", { value: o.value, style: { background: "var(--ek-color-surface-container-high)", color: "var(--ek-color-on-surface)" }, children: o.label }, o.value))
        }
      ),
      /* @__PURE__ */ jsx5(ChevronDown3, { size: 18, style: { position: "absolute", right: 14, pointerEvents: "none", color: "var(--ek-color-on-surface-variant)" } })
    ] })
  ] });
}
function Autocomplete({ label, options, value, onChange, placeholder }) {
  const [open, setOpen] = useState5(false);
  const [activeIdx, setActiveIdx] = useState5(-1);
  const id = useId4();
  const listId = `${id}-listbox`;
  const filtered = useMemo3(() => {
    const q = value.trim().toLowerCase();
    return q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
  }, [options, value]);
  const activeDescendant = open && activeIdx >= 0 && activeIdx < filtered.length ? `${listId}-opt-${activeIdx}` : void 0;
  return /* @__PURE__ */ jsxs5("div", { className: "ek-field-wrapper", style: { position: "relative" }, children: [
    /* @__PURE__ */ jsx5("label", { htmlFor: id, className: "ek-label-large", style: { color: "var(--ek-color-on-surface-variant)" }, children: label }),
    /* @__PURE__ */ jsx5("div", { className: "ek-field-box", children: /* @__PURE__ */ jsx5(
      "input",
      {
        id,
        role: "combobox",
        "aria-expanded": open,
        "aria-controls": listId,
        "aria-autocomplete": "list",
        "aria-activedescendant": activeDescendant,
        value,
        placeholder,
        onFocus: () => setOpen(true),
        onBlur: () => window.setTimeout(() => setOpen(false), 150),
        onKeyDown: (e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActiveIdx((i) => filtered.length ? (i + 1) % filtered.length : -1);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            setActiveIdx((i) => filtered.length ? (i - 1 + filtered.length) % filtered.length : -1);
          } else if (e.key === "Enter" && open && activeIdx >= 0 && filtered[activeIdx]) {
            e.preventDefault();
            onChange(filtered[activeIdx]);
            setOpen(false);
            setActiveIdx(-1);
          } else if (e.key === "Escape") {
            setOpen(false);
            setActiveIdx(-1);
          }
        },
        onChange: (e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIdx(-1);
        },
        className: "ek-field-input"
      }
    ) }),
    open && filtered.length > 0 && /* @__PURE__ */ jsx5(
      "ul",
      {
        id: listId,
        role: "listbox",
        style: {
          position: "absolute",
          top: "calc(100% + 6px)",
          left: 0,
          right: 0,
          margin: 0,
          padding: 6,
          listStyle: "none",
          borderRadius: 16,
          background: "var(--ek-color-surface-container-high)",
          border: "1px solid var(--ek-color-outline-variant)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.24)",
          zIndex: 60,
          maxHeight: 220,
          overflowY: "auto"
        },
        children: filtered.map((opt, idx) => /* @__PURE__ */ jsx5(
          "li",
          {
            id: `${listId}-opt-${idx}`,
            role: "option",
            "aria-selected": opt === value || idx === activeIdx,
            onMouseDown: () => {
              onChange(opt);
              setOpen(false);
            },
            style: {
              padding: "10px 12px",
              borderRadius: 10,
              cursor: "pointer",
              background: idx === activeIdx || opt === value ? "var(--ek-color-secondary-container)" : "transparent",
              color: idx === activeIdx || opt === value ? "var(--ek-color-on-secondary-container)" : "var(--ek-color-on-surface)"
            },
            children: opt
          },
          opt
        ))
      }
    )
  ] });
}
function Checkbox({ checked, onChange, label, disabled = false }) {
  const motionCtx = useExpressiveMotion5();
  return /* @__PURE__ */ jsxs5(
    "label",
    {
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        minHeight: 44,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1
      },
      children: [
        /* @__PURE__ */ jsx5(
          "input",
          {
            type: "checkbox",
            checked,
            disabled,
            onChange: (e) => {
              motionCtx.haptics.perform("selection");
              onChange(e.target.checked);
            },
            className: "ek-sr-only ek-checkbox-input"
          }
        ),
        /* @__PURE__ */ jsx5(
          motion5.span,
          {
            className: "ek-checkbox-box",
            animate: { scale: checked ? [0.85, 1.08, 1] : 1 },
            transition: motionCtx.getTransition("fastSpatial"),
            style: {
              width: 22,
              height: 22,
              borderRadius: 7,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: checked ? "var(--ek-color-primary)" : "transparent",
              border: checked ? "2px solid var(--ek-color-primary)" : "2px solid var(--ek-color-outline)",
              color: "var(--ek-color-on-primary)"
            },
            children: checked && /* @__PURE__ */ jsx5(Check2, { size: 14, strokeWidth: 3 })
          }
        ),
        /* @__PURE__ */ jsx5("span", { className: "ek-body-medium", children: label })
      ]
    }
  );
}
function RadioGroup({ label, value, onChange, options }) {
  const motionCtx = useExpressiveMotion5();
  const groupName = useId4();
  return /* @__PURE__ */ jsxs5("fieldset", { style: { border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }, children: [
    /* @__PURE__ */ jsx5("legend", { className: "ek-label-large", style: { color: "var(--ek-color-on-surface-variant)", marginBottom: 4 }, children: label }),
    options.map((opt) => {
      const selected = opt.value === value;
      return /* @__PURE__ */ jsxs5("label", { style: { display: "inline-flex", alignItems: "center", gap: 12, minHeight: 40, cursor: "pointer" }, children: [
        /* @__PURE__ */ jsx5(
          "input",
          {
            type: "radio",
            name: groupName,
            value: opt.value,
            checked: selected,
            onChange: () => {
              motionCtx.haptics.perform("selection");
              onChange(opt.value);
            },
            className: "ek-sr-only ek-radio-input"
          }
        ),
        /* @__PURE__ */ jsx5(
          "span",
          {
            className: "ek-radio-dot",
            style: {
              width: 22,
              height: 22,
              borderRadius: "50%",
              border: `2px solid ${selected ? "var(--ek-color-primary)" : "var(--ek-color-outline)"}`,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center"
            },
            children: selected && /* @__PURE__ */ jsx5(
              motion5.span,
              {
                initial: { scale: 0 },
                animate: { scale: 1 },
                transition: motionCtx.getTransition("fastSpatial"),
                style: { width: 10, height: 10, borderRadius: "50%", background: "var(--ek-color-primary)" }
              }
            )
          }
        ),
        /* @__PURE__ */ jsx5("span", { className: "ek-body-medium", children: opt.label })
      ] }, opt.value);
    })
  ] });
}
function Switch({ checked, onChange, label, disabled = false }) {
  const motionCtx = useExpressiveMotion5();
  return /* @__PURE__ */ jsxs5(
    "label",
    {
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1
      },
      children: [
        /* @__PURE__ */ jsx5(
          "button",
          {
            type: "button",
            role: "switch",
            "aria-checked": checked,
            "aria-label": label,
            disabled,
            onClick: () => {
              if (disabled) return;
              motionCtx.haptics.perform("selection");
              onChange(!checked);
            },
            style: {
              width: 54,
              height: 32,
              padding: 4,
              borderRadius: 9999,
              border: checked ? "2px solid transparent" : "2px solid var(--ek-color-outline)",
              background: checked ? "var(--ek-color-primary)" : "var(--ek-color-surface-container-highest)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: checked ? "flex-end" : "flex-start",
              cursor: "inherit",
              transition: "background-color 160ms ease, border-color 160ms ease"
            },
            children: /* @__PURE__ */ jsx5(
              motion5.span,
              {
                layout: true,
                transition: motionCtx.getTransition("fastSpatial"),
                style: {
                  width: checked ? 24 : 16,
                  height: checked ? 24 : 16,
                  borderRadius: "50%",
                  background: checked ? "var(--ek-color-on-primary)" : "var(--ek-color-outline)",
                  color: "var(--ek-color-primary)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center"
                },
                children: checked && /* @__PURE__ */ jsx5(Check2, { size: 14, strokeWidth: 3 })
              }
            )
          }
        ),
        label && /* @__PURE__ */ jsx5("span", { className: "ek-body-medium", children: label })
      ]
    }
  );
}
function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  formatValue = (v) => String(v)
}) {
  const id = useId4();
  const pct = Math.max(0, Math.min(100, (value - min) / (max - min || 1) * 100));
  return /* @__PURE__ */ jsxs5("div", { style: { display: "flex", flexDirection: "column", gap: 8, width: "100%" }, children: [
    /* @__PURE__ */ jsxs5("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
      /* @__PURE__ */ jsx5("label", { htmlFor: id, className: "ek-label-large", style: { color: "var(--ek-color-on-surface)" }, children: label }),
      /* @__PURE__ */ jsx5(
        "span",
        {
          className: "ek-label-medium",
          style: {
            padding: "2px 10px",
            borderRadius: 9999,
            background: "var(--ek-color-secondary-container)",
            color: "var(--ek-color-on-secondary-container)",
            fontFamily: "var(--ek-font-mono)"
          },
          children: formatValue(value)
        }
      )
    ] }),
    /* @__PURE__ */ jsxs5("div", { className: "ek-slider-wrap", style: { position: "relative", height: 32, display: "flex", alignItems: "center" }, children: [
      /* @__PURE__ */ jsx5(
        "div",
        {
          style: {
            position: "absolute",
            left: 0,
            right: 0,
            height: 12,
            borderRadius: 9999,
            background: "var(--ek-color-surface-container-highest)",
            overflow: "hidden"
          },
          children: /* @__PURE__ */ jsx5(
            "div",
            {
              style: {
                width: `${pct}%`,
                height: "100%",
                background: "var(--ek-color-primary)",
                borderRadius: "9999px 4px 4px 9999px"
              }
            }
          )
        }
      ),
      /* @__PURE__ */ jsx5(
        "div",
        {
          "aria-hidden": "true",
          style: {
            position: "absolute",
            left: `calc(${pct}% - 3px)`,
            width: 6,
            height: 28,
            borderRadius: 9999,
            background: "var(--ek-color-primary)",
            boxShadow: "0 0 0 3px var(--ek-color-surface)",
            pointerEvents: "none"
          }
        }
      ),
      /* @__PURE__ */ jsx5(
        "input",
        {
          id,
          type: "range",
          min,
          max,
          step,
          value,
          onChange: (e) => onChange(Number(e.target.value)),
          style: {
            position: "relative",
            width: "100%",
            height: 32,
            opacity: 0,
            cursor: "pointer",
            margin: 0
          }
        }
      )
    ] })
  ] });
}
function DatePicker({
  label,
  value,
  onChange
}) {
  return /* @__PURE__ */ jsx5(
    TextField,
    {
      label,
      type: "date",
      value,
      onChange: (e) => onChange(e.target.value),
      leadingIcon: /* @__PURE__ */ jsx5(Calendar, { size: 18 }),
      variant: "outlined"
    }
  );
}
function TimePicker({
  label,
  value,
  onChange
}) {
  return /* @__PURE__ */ jsx5(
    TextField,
    {
      label,
      type: "time",
      value,
      onChange: (e) => onChange(e.target.value),
      leadingIcon: /* @__PURE__ */ jsx5(Clock, { size: 18 }),
      variant: "outlined"
    }
  );
}

// src/interactions.tsx
import { useRef as useRef4, useState as useState6 } from "react";
import { AnimatePresence as AnimatePresence5, animate as animate2, motion as motion6, Reorder, useMotionValue as useMotionValue2, useTransform } from "motion/react";
import { GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { applyRubberBand, useExpressiveMotion as useExpressiveMotion6 } from "@expressive-kit/motion";
import { Fragment, jsx as jsx6, jsxs as jsxs6 } from "react/jsx-runtime";
function SwipeActionRow({
  startAction,
  endAction,
  triggerThreshold = 88,
  borderRadius = 20,
  children
}) {
  const motionCtx = useExpressiveMotion6();
  const x = useMotionValue2(0);
  const [removed, setRemoved] = useState6(false);
  const [armedSide, setArmedSide] = useState6(null);
  const armedRef = useRef4(null);
  const startScale = useTransform(x, [0, triggerThreshold], [0.45, 1]);
  const startOpacity = useTransform(x, [0, triggerThreshold * 0.6], [0, 1]);
  const endScale = useTransform(x, [-triggerThreshold, 0], [1, 0.45]);
  const endOpacity = useTransform(x, [-triggerThreshold * 0.6, 0], [1, 0]);
  const triggerAction = (spec, dir) => {
    if (spec.removes) {
      motionCtx.haptics.perform("medium");
      const slideDuration = motionCtx.isInstant ? 0 : 0.16 / motionCtx.timeScale;
      animate2(x, dir * 420, { duration: slideDuration, ease: "easeIn" }).then(() => {
        setRemoved(true);
        spec.onTrigger();
      });
    } else {
      motionCtx.haptics.perform("success");
      spec.onTrigger();
      animate2(x, 0, motionCtx.getTransition("defaultSpatial"));
    }
  };
  return /* @__PURE__ */ jsx6(AnimatePresence5, { children: !removed && /* @__PURE__ */ jsxs6(
    motion6.div,
    {
      exit: { height: 0, opacity: 0, marginBottom: 0 },
      transition: motionCtx.getTransition("defaultSpatial"),
      style: {
        position: "relative",
        overflow: "hidden",
        borderRadius
      },
      children: [
        /* @__PURE__ */ jsxs6(
          "div",
          {
            "aria-hidden": "true",
            style: {
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingInline: 22,
              background: armedSide === "start" ? startAction?.containerColor ?? "var(--ek-color-tertiary-container)" : armedSide === "end" ? endAction?.containerColor ?? "var(--ek-color-error-container)" : "var(--ek-color-surface-container-highest)",
              transition: "background-color 140ms ease"
            },
            children: [
              startAction ? /* @__PURE__ */ jsxs6(
                motion6.div,
                {
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    scale: startScale,
                    opacity: startOpacity,
                    color: startAction.contentColor ?? "var(--ek-color-on-tertiary-container)",
                    fontWeight: 600
                  },
                  children: [
                    startAction.icon,
                    /* @__PURE__ */ jsx6("span", { className: "ek-label-large", children: startAction.label })
                  ]
                }
              ) : /* @__PURE__ */ jsx6("span", {}),
              endAction ? /* @__PURE__ */ jsxs6(
                motion6.div,
                {
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    scale: endScale,
                    opacity: endOpacity,
                    color: endAction.contentColor ?? "var(--ek-color-on-error-container)",
                    fontWeight: 600
                  },
                  children: [
                    /* @__PURE__ */ jsx6("span", { className: "ek-label-large", children: endAction.label }),
                    endAction.icon
                  ]
                }
              ) : /* @__PURE__ */ jsx6("span", {})
            ]
          }
        ),
        /* @__PURE__ */ jsx6(
          motion6.div,
          {
            drag: "x",
            dragDirectionLock: true,
            dragConstraints: {
              left: endAction ? -triggerThreshold * 1.8 : 0,
              right: startAction ? triggerThreshold * 1.8 : 0
            },
            dragElastic: 0.18,
            style: {
              x,
              position: "relative",
              zIndex: 1,
              touchAction: "pan-y"
            },
            onDrag: (_, info) => {
              const raw = info.offset.x;
              let effective = raw;
              if (raw > 0 && startAction && !startAction.removes) {
                effective = applyRubberBand(raw, triggerThreshold, 0.35);
              } else if (raw < 0 && endAction && !endAction.removes) {
                effective = applyRubberBand(raw, triggerThreshold, 0.35);
              }
              const nextArmed = effective >= triggerThreshold && startAction ? "start" : effective <= -triggerThreshold && endAction ? "end" : null;
              if (nextArmed !== armedRef.current) {
                armedRef.current = nextArmed;
                setArmedSide(nextArmed);
                if (nextArmed) motionCtx.haptics.perform("selection");
              }
            },
            onDragEnd: (_, info) => {
              const ox = info.offset.x;
              const vx = info.velocity.x;
              const flingStart = vx > 550 && ox > triggerThreshold * 0.4;
              const flingEnd = vx < -550 && ox < -triggerThreshold * 0.4;
              setArmedSide(null);
              armedRef.current = null;
              if (startAction && (ox >= triggerThreshold || flingStart)) {
                triggerAction(startAction, 1);
              } else if (endAction && (ox <= -triggerThreshold || flingEnd)) {
                triggerAction(endAction, -1);
              } else {
                animate2(x, 0, motionCtx.getTransition("defaultSpatial"));
              }
            },
            children
          }
        ),
        /* @__PURE__ */ jsxs6(
          "div",
          {
            className: "ek-sr-only-focusable",
            style: {
              display: "flex",
              gap: 8,
              padding: "6px 12px",
              background: "var(--ek-color-surface-container-high)"
            },
            children: [
              startAction && /* @__PURE__ */ jsx6(
                "button",
                {
                  type: "button",
                  className: "ek-btn ek-btn--tonal",
                  style: { minHeight: 34, paddingInline: 12, borderRadius: 9999, fontSize: "0.75rem" },
                  onClick: () => triggerAction(startAction, 1),
                  children: startAction.label
                }
              ),
              endAction && /* @__PURE__ */ jsx6(
                "button",
                {
                  type: "button",
                  className: "ek-btn ek-btn--tonal",
                  style: { minHeight: 34, paddingInline: 12, borderRadius: 9999, fontSize: "0.75rem" },
                  onClick: () => triggerAction(endAction, -1),
                  children: endAction.label
                }
              )
            ]
          }
        )
      ]
    }
  ) });
}
function ReorderableList({
  items,
  onReorder,
  renderItem
}) {
  const motionCtx = useExpressiveMotion6();
  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [picked] = copy.splice(index, 1);
    copy.splice(target, 0, picked);
    motionCtx.haptics.perform("selection");
    onReorder(copy);
  };
  return /* @__PURE__ */ jsx6(
    Reorder.Group,
    {
      axis: "y",
      values: [...items],
      onReorder: (next) => onReorder(next),
      style: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 },
      children: items.map((item, idx) => /* @__PURE__ */ jsxs6(
        Reorder.Item,
        {
          value: item,
          transition: motionCtx.getTransition("defaultSpatial"),
          style: {
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            borderRadius: 18,
            background: "var(--ek-color-surface-container-low)",
            border: "1px solid var(--ek-color-outline-variant)",
            cursor: "grab"
          },
          children: [
            /* @__PURE__ */ jsx6(GripVertical, { size: 18, style: { color: "var(--ek-color-on-surface-variant)", flexShrink: 0 } }),
            /* @__PURE__ */ jsx6("div", { style: { flex: 1, minWidth: 0 }, children: renderItem ? renderItem(item) : /* @__PURE__ */ jsxs6(Fragment, { children: [
              /* @__PURE__ */ jsx6("div", { className: "ek-title-small-emphasized", children: item.label }),
              item.subtitle && /* @__PURE__ */ jsx6("div", { className: "ek-body-small", style: { color: "var(--ek-color-on-surface-variant)" }, children: item.subtitle })
            ] }) }),
            /* @__PURE__ */ jsxs6("div", { style: { display: "inline-flex", gap: 4 }, children: [
              /* @__PURE__ */ jsx6(
                "button",
                {
                  type: "button",
                  "aria-label": `Move ${item.label} up`,
                  disabled: idx === 0,
                  onClick: () => move(idx, -1),
                  className: "ek-icon-btn",
                  style: { width: 34, height: 34, borderRadius: 9999, background: "var(--ek-color-surface-container-high)", color: "var(--ek-color-on-surface)" },
                  children: /* @__PURE__ */ jsx6(ArrowUp, { size: 15 })
                }
              ),
              /* @__PURE__ */ jsx6(
                "button",
                {
                  type: "button",
                  "aria-label": `Move ${item.label} down`,
                  disabled: idx === items.length - 1,
                  onClick: () => move(idx, 1),
                  className: "ek-icon-btn",
                  style: { width: 34, height: 34, borderRadius: 9999, background: "var(--ek-color-surface-container-high)", color: "var(--ek-color-on-surface)" },
                  children: /* @__PURE__ */ jsx6(ArrowDown, { size: 15 })
                }
              )
            ] })
          ]
        },
        item.id
      ))
    }
  );
}
export {
  Accordion,
  AdaptiveNavigationScaffold,
  Autocomplete,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Chip,
  DataTable,
  DatePicker,
  Dialog,
  Divider,
  ExpressiveBottomSheet,
  ExpressiveCtaButton,
  ExpressiveSectionHeader,
  ExpressiveSkeleton,
  ExpressiveSnackbarCard,
  ExpressiveStateView,
  ExpressiveToggleChoice,
  Fab,
  FloatingExpressiveDock,
  FloatingToolbar,
  IconButton,
  List,
  ListItem,
  LoadingIndicator,
  NavigationBar,
  NavigationDrawer,
  NavigationRail,
  Popover,
  RadioGroup,
  ReorderableList,
  SearchField,
  SegmentedControl,
  SegmentedListCard,
  Select,
  Slider,
  SnackbarProvider,
  SplitButton,
  SwipeActionRow,
  Switch,
  Tabs,
  TextField,
  TimePicker,
  Toast,
  TonalIconBadge,
  Tooltip,
  TopAppBar,
  WavyProgress,
  useSheetDismiss,
  useSnackbar
};
