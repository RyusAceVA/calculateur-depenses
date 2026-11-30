// src/index.tsx
import { jsx } from "react/jsx-runtime";
function ExpressiveIcon({
  children,
  size = 20,
  label,
  className = "",
  style
}) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: `ek-icon ${className}`.trim(),
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        flexShrink: 0,
        lineHeight: 1,
        ...style
      },
      children
    }
  );
}
export {
  ExpressiveIcon
};
