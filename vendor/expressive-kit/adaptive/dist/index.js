// src/index.tsx
import { useEffect, useState } from "react";
import { ExpressiveBreakpoints } from "@expressive-kit/tokens";
import { jsx } from "react/jsx-runtime";
function classifyWindowWidth(width) {
  if (width >= ExpressiveBreakpoints.largeMin) return "large";
  if (width >= ExpressiveBreakpoints.expandedMin) return "expanded";
  if (width >= ExpressiveBreakpoints.mediumMin) return "medium";
  return "compact";
}
function isWideWidthClass(widthClass) {
  return widthClass !== "compact";
}
function useWindowWidthClass(ssrFallback = "expanded") {
  const fallbackWidth = ssrFallback === "compact" ? 390 : ssrFallback === "medium" ? 720 : ssrFallback === "expanded" ? 960 : 1280;
  const [state, setState] = useState({
    widthClass: ssrFallback,
    width: fallbackWidth
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => {
      const w = window.innerWidth;
      const nextClass = classifyWindowWidth(w);
      setState((prev) => prev.widthClass === nextClass ? prev : { widthClass: nextClass, width: w });
    };
    update();
    if (typeof window.matchMedia === "function") {
      const mqs = [
        window.matchMedia(`(min-width: ${ExpressiveBreakpoints.mediumMin}px)`),
        window.matchMedia(`(min-width: ${ExpressiveBreakpoints.expandedMin}px)`),
        window.matchMedia(`(min-width: ${ExpressiveBreakpoints.largeMin}px)`)
      ];
      mqs.forEach((mq) => mq.addEventListener("change", update));
      return () => mqs.forEach((mq) => mq.removeEventListener("change", update));
    }
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);
  const { widthClass, width } = state;
  return {
    widthClass,
    width,
    isCompact: widthClass === "compact",
    isMedium: widthClass === "medium",
    isExpanded: widthClass === "expanded",
    isLarge: widthClass === "large",
    isWide: widthClass !== "compact"
  };
}
function ReadableContent({
  maxWidth = ExpressiveBreakpoints.readableMax,
  children,
  style,
  ...rest
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        width: "100%",
        maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth,
        marginInline: "auto",
        ...style
      },
      ...rest,
      children
    }
  );
}
function HorizontalBleed({
  paddingPx = 16,
  children,
  style,
  ...rest
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        marginInline: `-${paddingPx}px`,
        paddingInline: `${paddingPx}px`,
        ...style
      },
      ...rest,
      children
    }
  );
}
function ResponsiveGrid({
  columns = { compact: 1, medium: 2, expanded: 3, large: 4 },
  gap = 16,
  children,
  style,
  ...rest
}) {
  const { widthClass } = useWindowWidthClass();
  const cols = columns[widthClass] ?? (widthClass === "large" ? columns.expanded ?? columns.medium ?? 1 : widthClass === "expanded" ? columns.medium ?? 1 : columns.compact ?? 1);
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: typeof gap === "number" ? `${gap}px` : gap,
        ...style
      },
      ...rest,
      children
    }
  );
}
export {
  HorizontalBleed,
  ReadableContent,
  ResponsiveGrid,
  classifyWindowWidth,
  isWideWidthClass,
  useWindowWidthClass
};
