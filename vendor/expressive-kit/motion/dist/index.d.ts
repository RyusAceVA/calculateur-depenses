import { ResolvedMotionConfig, ExpressiveMotionProfile, ExpressiveTransitionSpec } from './physics.js';
export { InstantTransition, MotionSpringTransition, SpringPhysicsSpec, applyRubberBand, clampTimeScale, evaluateSpringAt, resolveMotionConfig, toMotionSpring } from './physics.js';
import React from 'react';
import { ExpressiveShapeName } from '@expressive-kit/shapes';
import '@expressive-kit/tokens';

type HapticFeedbackKind = 'selection' | 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';
interface ExpressiveHapticsEngine {
    readonly isSupported: boolean;
    readonly perform: (kind: HapticFeedbackKind) => void;
}
declare const NoOpExpressiveHaptics: ExpressiveHapticsEngine;
declare function createWebHaptics(enabled?: boolean, throttleMs?: number): ExpressiveHapticsEngine;

interface ExpressiveMotionContextValue extends ResolvedMotionConfig {
    readonly setProfile: (profile: ExpressiveMotionProfile) => void;
    readonly setTimeScale: (scale: number) => void;
    readonly hapticsEnabled: boolean;
    readonly setHapticsEnabled: (enabled: boolean) => void;
    readonly haptics: ExpressiveHapticsEngine;
    readonly systemReducedMotion: boolean;
}
declare function useSystemReducedMotion(): boolean;
interface ExpressiveMotionProviderProps {
    children: React.ReactNode;
    defaultProfile?: ExpressiveMotionProfile;
    profile?: ExpressiveMotionProfile;
    onProfileChange?: (profile: ExpressiveMotionProfile) => void;
    defaultTimeScale?: number;
    timeScale?: number;
    onTimeScaleChange?: (scale: number) => void;
    defaultHapticsEnabled?: boolean;
}
declare function ExpressiveMotionProvider({ children, defaultProfile, profile: controlledProfile, onProfileChange, defaultTimeScale, timeScale: controlledTimeScale, onTimeScaleChange, defaultHapticsEnabled, }: ExpressiveMotionProviderProps): React.JSX.Element;
declare function useExpressiveMotion(): ExpressiveMotionContextValue;
declare function useExpressiveHaptics(): ExpressiveHapticsEngine;

interface ExpressiveSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    disabled?: boolean;
    pressedScale?: number;
    hoverScale?: number;
    haptic?: HapticFeedbackKind | false;
    as?: 'div' | 'button' | 'article';
    onPress?: () => void;
}
declare function ExpressiveSurface({ children, disabled, pressedScale, hoverScale, haptic, as, onPress, onClick, onKeyDown, className, style, ...rest }: ExpressiveSurfaceProps): React.JSX.Element;
interface StaggeredRevealProps {
    children: React.ReactNode;
    index: number;
    maxAnimatedIndex?: number;
    staggerDelayMs?: number;
    travelDistancePx?: number;
    className?: string;
    style?: React.CSSProperties;
}
declare function StaggeredReveal({ children, index, maxAnimatedIndex, staggerDelayMs, travelDistancePx, className, style, }: StaggeredRevealProps): React.JSX.Element;
interface MorphingShapeContainerProps {
    shapes: readonly ExpressiveShapeName[];
    activeIndex: number;
    size?: number;
    containerColor?: string;
    contentColor?: string;
    rotateOnMorph?: boolean;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
}
declare function MorphingShapeContainer({ shapes, activeIndex, size, containerColor, contentColor, rotateOnMorph, className, style, children, }: MorphingShapeContainerProps): React.JSX.Element;
declare function useExpressiveTransitions(): {
    fadeThrough: {
        initial: {
            opacity: number;
            scale?: undefined;
        } | {
            opacity: number;
            scale: number;
        };
        animate: {
            opacity: number;
            scale: number;
            transition: ExpressiveTransitionSpec;
        };
        exit: {
            opacity: number;
            transition?: undefined;
        } | {
            opacity: number;
            transition: ExpressiveTransitionSpec;
        };
    };
    sharedAxisHorizontal: (forward?: boolean) => {
        initial: {
            opacity: number;
            x?: undefined;
        } | {
            opacity: number;
            x: number;
        };
        animate: {
            opacity: number;
            x: number;
            transition: ExpressiveTransitionSpec;
        };
        exit: {
            opacity: number;
            x?: undefined;
            transition?: undefined;
        } | {
            opacity: number;
            x: number;
            transition: ExpressiveTransitionSpec;
        };
    };
};

export { type ExpressiveHapticsEngine, type ExpressiveMotionContextValue, ExpressiveMotionProfile, ExpressiveMotionProvider, type ExpressiveMotionProviderProps, ExpressiveSurface, type ExpressiveSurfaceProps, ExpressiveTransitionSpec, type HapticFeedbackKind, MorphingShapeContainer, type MorphingShapeContainerProps, NoOpExpressiveHaptics, ResolvedMotionConfig, StaggeredReveal, type StaggeredRevealProps, createWebHaptics, useExpressiveHaptics, useExpressiveMotion, useExpressiveTransitions, useSystemReducedMotion };
