interface Point2D {
    readonly x: number;
    readonly y: number;
}
interface CubicSegment {
    readonly cp1x: number;
    readonly cp1y: number;
    readonly cp2x: number;
    readonly cp2y: number;
    readonly x: number;
    readonly y: number;
}
/**
 * Canonical normalized [0..1] closed cubic-bezier loop with fixed segment count (36).
 * Fixed topology + shared starting angle (-PI/2) guarantees smooth geometric morphing
 * between any two Expressive shapes.
 */
interface CanonicalShape {
    readonly id: ExpressiveShapeName;
    readonly label: string;
    readonly startX: number;
    readonly startY: number;
    readonly segments: readonly CubicSegment[];
}
type ExpressiveShapeName = 'circle' | 'squircle' | 'roundedSquare' | 'pill' | 'cookie4' | 'cookie6' | 'cookie9' | 'cookie12' | 'clover4' | 'clover8' | 'sunny' | 'flower' | 'gem' | 'pentagon' | 'softBurst' | 'arch' | 'heart' | 'scalloped' | 'slanted';
declare const EXPRESSIVE_SHAPES: Readonly<Record<ExpressiveShapeName, CanonicalShape>>;
declare const EXPRESSIVE_SHAPE_NAMES: ExpressiveShapeName[];
declare const DEFAULT_LOADING_MORPH_SEQUENCE: readonly ExpressiveShapeName[];
declare function getExpressiveShape(name: ExpressiveShapeName): CanonicalShape;
/**
 * Converts a CanonicalShape into an SVG path `d` string scaled to [0..width] x [0..height].
 */
declare function shapeToSvgPath(shape: CanonicalShape, width?: number, height?: number): string;
/**
 * Continuously morphs between two CanonicalShapes at progress `t` (supports spring overshoot outside [0, 1]!).
 * Outputs an SVG path `d` string directly with zero intermediate object allocations.
 */
declare function morphToSvgPath(from: CanonicalShape, to: CanonicalShape, progress: number, width?: number, height?: number): string;
/**
 * Generates CSS `border-radius` for a vertical SegmentedListCard stack.
 * Matches Android `ExpressiveShapes.segmentedVertical(index, count, outerRadius = 20, innerRadius = 4)`.
 */
declare function segmentedVerticalRadius(index: number, count: number, outerRadiusPx?: number, innerRadiusPx?: number): string;
/**
 * Generates CSS `border-radius` for a horizontal segmented button group.
 * Matches Android `ExpressiveShapes.segmentedHorizontal(index, count, outerRadius = 20, innerRadius = 4)`.
 */
declare function segmentedHorizontalRadius(index: number, count: number, outerRadiusPx?: number, innerRadiusPx?: number): string;

export { type CanonicalShape, type CubicSegment, DEFAULT_LOADING_MORPH_SEQUENCE, EXPRESSIVE_SHAPES, EXPRESSIVE_SHAPE_NAMES, type ExpressiveShapeName, type Point2D, getExpressiveShape, morphToSvgPath, segmentedHorizontalRadius, segmentedVerticalRadius, shapeToSvgPath };
