// src/physics.ts
import {
  ExpressiveMotionTokens
} from "@expressive-kit/tokens";
function clampTimeScale(timeScale) {
  return Math.max(0.1, Math.min(1, timeScale));
}
function toMotionSpring(spec, timeScale = 1, initialVelocity) {
  const s = clampTimeScale(timeScale);
  const scaledStiffness = spec.stiffness * s * s;
  const damping = 2 * spec.dampingRatio * Math.sqrt(scaledStiffness * spec.mass);
  return {
    type: "spring",
    stiffness: Number(scaledStiffness.toFixed(3)),
    damping: Number(damping.toFixed(3)),
    mass: spec.mass,
    ...initialVelocity !== void 0 ? { velocity: initialVelocity } : {}
  };
}
function evaluateSpringAt(spec, tSeconds, initialVelocity = 0) {
  if (tSeconds <= 0) return 0;
  const { stiffness: k, dampingRatio: zeta, mass: m } = spec;
  const omega0 = Math.sqrt(k / m);
  const x0 = -1;
  const v0 = initialVelocity;
  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * omega0 * tSeconds);
    const A = x0;
    const B = (zeta * omega0 * x0 + v0) / omegaD;
    return 1 + decay * (A * Math.cos(omegaD * tSeconds) + B * Math.sin(omegaD * tSeconds));
  }
  if (Math.abs(zeta - 1) < 1e-6) {
    const decay = Math.exp(-omega0 * tSeconds);
    return 1 + decay * (x0 + (v0 + omega0 * x0) * tSeconds);
  }
  const root = Math.sqrt(zeta * zeta - 1);
  const s1 = -omega0 * (zeta - root);
  const s2 = -omega0 * (zeta + root);
  const c2 = (v0 - s1 * x0) / (s2 - s1);
  const c1 = x0 - c2;
  return 1 + c1 * Math.exp(s1 * tSeconds) + c2 * Math.exp(s2 * tSeconds);
}
function applyRubberBand(offset, threshold, resistance = 0.35) {
  const abs = Math.abs(offset);
  if (abs <= threshold) return offset;
  const sign = offset < 0 ? -1 : 1;
  return sign * (threshold + (abs - threshold) * resistance);
}
function resolveMotionConfig(profile, systemReducedMotion, timeScale = 1) {
  const effectiveProfile = systemReducedMotion ? "reduced" : profile;
  const isInstant = effectiveProfile === "reduced";
  const isCalm = effectiveProfile === "reduced" || effectiveProfile === "lite";
  const scheme = effectiveProfile === "expressive" ? "expressive" : "standard";
  const clampedScale = clampTimeScale(timeScale);
  const getSpec = (token) => {
    const raw = ExpressiveMotionTokens[scheme][token];
    return {
      stiffness: raw.stiffness,
      dampingRatio: raw.dampingRatio,
      mass: raw.mass
    };
  };
  const getTransition = (token, velocity) => {
    if (isInstant) return { duration: 0 };
    return toMotionSpring(getSpec(token), clampedScale, velocity);
  };
  return {
    profile: effectiveProfile,
    scheme,
    isCalm,
    isInstant,
    timeScale: clampedScale,
    getSpec,
    getTransition
  };
}

export {
  clampTimeScale,
  toMotionSpring,
  evaluateSpringAt,
  applyRubberBand,
  resolveMotionConfig
};
