import React from 'react';

type WindowWidthClass = 'compact' | 'medium' | 'expanded' | 'large';
declare function classifyWindowWidth(width: number): WindowWidthClass;
declare function isWideWidthClass(widthClass: WindowWidthClass): boolean;
declare function useWindowWidthClass(ssrFallback?: WindowWidthClass): {
    widthClass: WindowWidthClass;
    width: number;
    isCompact: boolean;
    isMedium: boolean;
    isExpanded: boolean;
    isLarge: boolean;
    isWide: boolean;
};
interface ReadableContentProps extends React.HTMLAttributes<HTMLDivElement> {
    maxWidth?: number | string;
    children: React.ReactNode;
}
declare function ReadableContent({ maxWidth, children, style, ...rest }: ReadableContentProps): React.JSX.Element;
interface HorizontalBleedProps extends React.HTMLAttributes<HTMLDivElement> {
    paddingPx?: number;
    children: React.ReactNode;
}
declare function HorizontalBleed({ paddingPx, children, style, ...rest }: HorizontalBleedProps): React.JSX.Element;
interface ResponsiveGridProps extends React.HTMLAttributes<HTMLDivElement> {
    columns?: Partial<Record<WindowWidthClass, number>>;
    gap?: number | string;
    children: React.ReactNode;
}
declare function ResponsiveGrid({ columns, gap, children, style, ...rest }: ResponsiveGridProps): React.JSX.Element;

export { HorizontalBleed, type HorizontalBleedProps, ReadableContent, type ReadableContentProps, ResponsiveGrid, type ResponsiveGridProps, type WindowWidthClass, classifyWindowWidth, isWideWidthClass, useWindowWidthClass };
