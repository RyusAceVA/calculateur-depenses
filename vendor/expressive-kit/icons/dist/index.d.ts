import React from 'react';

interface ExpressiveIconProps {
    children: React.ReactNode;
    size?: number;
    label?: string;
    className?: string;
    style?: React.CSSProperties;
}
declare function ExpressiveIcon({ children, size, label, className, style, }: ExpressiveIconProps): React.JSX.Element;

export { ExpressiveIcon, type ExpressiveIconProps };
