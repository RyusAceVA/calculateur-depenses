import { MotionSchemeName, MotionTokenName } from '@expressive-kit/tokens';

type ExpressiveMotionProfile = 'expressive' | 'standard' | 'lite' | 'reduced';
interface SpringPhysicsSpec {
    readonly stiffness: number;
    readonly dampingRatio: number;
    readonly mass: number;
}
interface MotionSpringTransition {
    readonly type: 'spring';
    readonly stiffness: number;
    readonly damping: number;
    readonly mass: number;
    readonly velocity?: number;
}
interface InstantTransition {
    readonly duration: 0;
}
type ExpressiveTransitionSpec = MotionSpringTransition | InstantTransition;
/**
 * Clamps timeScale to [0.1, 1.0] (matching Android TimeScaledMotionScheme).
 */
declare function clampTimeScale(timeScale: number): number;
/**
 * Converts Material 3 (stiffness, dampingRatio, mass) into Motion's (stiffness, damping, mass)
 * with mathematically exact time scaling: k' = k * s^2, c' = 2 * zeta * sqrt(k' * m).
 */
declare function toMotionSpring(spec: SpringPhysicsSpec, timeScale?: number, initialVelocity?: number): MotionSpringTransition;
/**
 * Evaluates a damped harmonic oscillator from 0 -> 1 at time `tSeconds`.
 * Useful for Motion Playground live curves and deterministic testing.
 */
declare function evaluateSpringAt(spec: SpringPhysicsSpec, tSeconds: number, initialVelocity?: number): number;
/**
 * Rubber-band displacement resistance past a threshold (matching Android SwipeActionRow 0.35f).
 */
declare function applyRubberBand(offset: number, threshold: number, resistance?: number): number;
interface ResolvedMotionConfig {
    readonly profile: ExpressiveMotionProfile;
    readonly scheme: MotionSchemeName;
    readonly isCalm: boolean;
    readonly isInstant: boolean;
    readonly timeScale: number;
    readonly getSpec: (token: MotionTokenName) => SpringPhysicsSpec;
    readonly getTransition: (token: MotionTokenName, velocity?: number) => ExpressiveTransitionSpec;
}
declare function resolveMotionConfig(profile: ExpressiveMotionProfile, systemReducedMotion: boolean, timeScale?: number): ResolvedMotionConfig;

export { type ExpressiveMotionProfile, type ExpressiveTransitionSpec, type InstantTransition, type MotionSpringTransition, type ResolvedMotionConfig, type SpringPhysicsSpec, applyRubberBand, clampTimeScale, evaluateSpringAt, resolveMotionConfig, toMotionSpring };
