import React from 'react';
import { ExpressiveShapeName } from '@expressive-kit/shapes';

type ButtonVariant = 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    shape?: 'pill' | 'square';
    leadingIcon?: React.ReactNode;
    trailingIcon?: React.ReactNode;
    loading?: boolean;
    fullWidth?: boolean;
}
declare function Button({ variant, size, shape, leadingIcon, trailingIcon, loading, fullWidth, disabled, children, onClick, className, style, type, ...rest }: ButtonProps): React.JSX.Element;
interface ExpressiveCtaButtonProps extends Omit<ButtonProps, 'variant' | 'size'> {
    tonal?: boolean;
    icon?: React.ReactNode;
}
declare function ExpressiveCtaButton({ tonal, icon, children, ...rest }: ExpressiveCtaButtonProps): React.JSX.Element;
type IconButtonVariant = 'standard' | 'filled' | 'tonal' | 'outlined';
interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: IconButtonVariant;
    size?: 'sm' | 'md' | 'lg';
    selected?: boolean;
    label: string;
    children: React.ReactNode;
}
declare function IconButton({ variant, size, selected, label, disabled, onClick, children, className, style, type, ...rest }: IconButtonProps): React.JSX.Element;
interface FabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon: React.ReactNode;
    label: string;
    extended?: boolean;
    size?: 'sm' | 'md' | 'lg';
    tone?: 'primary' | 'secondary' | 'tertiary' | 'surface';
}
declare function Fab({ icon, label, extended, size, tone, onClick, style, className, type, ...rest }: FabProps): React.JSX.Element;
interface SplitButtonOption {
    readonly id: string;
    readonly label: string;
    readonly icon?: React.ReactNode;
    readonly onSelect: () => void;
}
interface SplitButtonProps {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    options: readonly SplitButtonOption[];
    variant?: 'filled' | 'tonal';
    disabled?: boolean;
}
declare function SplitButton({ label, icon, onClick, options, variant, disabled, }: SplitButtonProps): React.JSX.Element;
interface ExpressiveToggleChoiceProps {
    checked: boolean;
    label: string;
    icon?: React.ReactNode;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
}
declare function ExpressiveToggleChoice({ checked, label, icon, onCheckedChange, disabled, }: ExpressiveToggleChoiceProps): React.JSX.Element;
interface ButtonGroupOption<T extends string = string> {
    readonly value: T;
    readonly label: string;
    readonly icon?: React.ReactNode;
}
interface ButtonGroupProps<T extends string = string> {
    options: readonly ButtonGroupOption<T>[];
    value: T;
    onChange: (value: T, event: React.MouseEvent<HTMLButtonElement>) => void;
    ariaLabel?: string;
}
declare function ButtonGroup<T extends string = string>({ options, value, onChange, ariaLabel, }: ButtonGroupProps<T>): React.JSX.Element;
interface SegmentedControlProps<T extends string = string> {
    options: readonly ButtonGroupOption<T>[];
    value: T;
    onChange: (value: T, event: React.MouseEvent<HTMLButtonElement>) => void;
    layoutId?: string;
    ariaLabel?: string;
}
declare function SegmentedControl<T extends string = string>({ options, value, onChange, layoutId, ariaLabel, }: SegmentedControlProps<T>): React.JSX.Element;

type DockStyle = 'pill' | 'labels' | 'shapes' | 'toolbar';
interface NavDestination {
    readonly id: string;
    readonly label: string;
    readonly icon: React.ReactNode;
    readonly badgeCount?: number;
    readonly shape?: ExpressiveShapeName;
}
interface FloatingExpressiveDockProps {
    destinations: readonly NavDestination[];
    selectedId: string;
    onSelect: (id: string) => void;
    styleVariant?: DockStyle;
    visible?: boolean;
    layoutId?: string;
}
declare function FloatingExpressiveDock({ destinations, selectedId, onSelect, styleVariant, visible, layoutId, }: FloatingExpressiveDockProps): React.JSX.Element;
declare function NavigationBar({ destinations, selectedId, onSelect, }: {
    destinations: readonly NavDestination[];
    selectedId: string;
    onSelect: (id: string) => void;
}): React.JSX.Element;
declare function NavigationRail({ destinations, selectedId, onSelect, header, footer, }: {
    destinations: readonly NavDestination[];
    selectedId: string;
    onSelect: (id: string) => void;
    header?: React.ReactNode;
    footer?: React.ReactNode;
}): React.JSX.Element;
declare function NavigationDrawer({ destinations, selectedId, onSelect, header, footer, width, }: {
    destinations: readonly NavDestination[];
    selectedId: string;
    onSelect: (id: string) => void;
    header?: React.ReactNode;
    footer?: React.ReactNode;
    width?: number;
}): React.JSX.Element;
interface AdaptiveNavigationScaffoldProps {
    destinations: readonly NavDestination[];
    selectedId: string;
    onSelect: (id: string) => void;
    dockStyle?: DockStyle;
    hideDockOnScroll?: boolean;
    header?: React.ReactNode;
    railHeader?: React.ReactNode;
    footer?: React.ReactNode;
    children: React.ReactNode;
}
declare function AdaptiveNavigationScaffold({ destinations, selectedId, onSelect, dockStyle, hideDockOnScroll, header, railHeader, footer, children, }: AdaptiveNavigationScaffoldProps): React.JSX.Element;
declare function FloatingToolbar({ children, style, }: {
    children: React.ReactNode;
    style?: React.CSSProperties;
}): React.JSX.Element;
interface TabItem {
    readonly id: string;
    readonly label: string;
    readonly icon?: React.ReactNode;
}
declare function Tabs({ tabs, activeId, onChange, layoutId, }: {
    tabs: readonly TabItem[];
    activeId: string;
    onChange: (id: string) => void;
    layoutId?: string;
}): React.JSX.Element;
declare function TopAppBar({ title, subtitle, leading, actions, }: {
    title: string;
    subtitle?: string;
    leading?: React.ReactNode;
    actions?: React.ReactNode;
}): React.JSX.Element;
declare function Breadcrumbs({ items, }: {
    items: readonly {
        label: string;
        onClick?: () => void;
    }[];
}): React.JSX.Element;

type CardVariant = 'filled' | 'tonal' | 'elevated' | 'outlined' | 'hero';
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: CardVariant;
    interactive?: boolean;
    padding?: number | string;
}
declare function Card({ variant, interactive, padding, className, style, children, onClick, ...rest }: CardProps): React.JSX.Element;
interface SegmentedListCardProps {
    index: number;
    count: number;
    selected?: boolean;
    outerRadius?: number;
    innerRadius?: number;
    onClick?: () => void;
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}
declare function SegmentedListCard({ index, count, selected, outerRadius, innerRadius, onClick, children, className, style, }: SegmentedListCardProps): React.JSX.Element;
declare function List({ children, style }: {
    children: React.ReactNode;
    style?: React.CSSProperties;
}): React.JSX.Element;
interface ListItemProps {
    headline: string;
    supportingText?: string;
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    onClick?: () => void;
}
declare function ListItem({ headline, supportingText, leading, trailing, onClick }: ListItemProps): React.JSX.Element;
declare function Divider({ inset }: {
    inset?: boolean;
}): React.JSX.Element;
interface ChipProps {
    label: string;
    selected?: boolean;
    icon?: React.ReactNode;
    onClick?: () => void;
    onRemove?: () => void;
}
declare function Chip({ label, selected, icon, onClick, onRemove }: ChipProps): React.JSX.Element;
declare function Badge({ count, label, tone, }: {
    count?: number;
    label?: string;
    tone?: 'error' | 'primary' | 'tertiary';
}): React.JSX.Element;
interface TonalIconBadgeProps {
    icon: React.ReactNode;
    accentColor: string;
    size?: number;
    shape?: ExpressiveShapeName;
}
declare function TonalIconBadge({ icon, accentColor, size, shape, }: TonalIconBadgeProps): React.JSX.Element;
interface AvatarProps {
    name: string;
    src?: string;
    size?: number;
    shape?: ExpressiveShapeName;
    accentColor?: string;
}
declare function Avatar({ name, src, size, shape, accentColor }: AvatarProps): React.JSX.Element;
interface AccordionItem {
    readonly id: string;
    readonly title: string;
    readonly content: React.ReactNode;
}
declare function Accordion({ items }: {
    items: readonly AccordionItem[];
}): React.JSX.Element;
interface DataTableColumn<T> {
    readonly key: keyof T & string;
    readonly header: string;
    readonly sortable?: boolean;
    readonly render?: (row: T) => React.ReactNode;
}
interface DataTableProps<T extends {
    id: string;
}> {
    columns: readonly DataTableColumn<T>[];
    rows: readonly T[];
    caption?: string;
}
declare function DataTable<T extends {
    id: string;
}>({ columns, rows, caption }: DataTableProps<T>): React.JSX.Element;
interface ExpressiveSectionHeaderProps {
    title: string;
    subtitle?: string;
    onSeeAll?: () => void;
    seeAllLabel?: string;
    trailing?: React.ReactNode;
}
declare function ExpressiveSectionHeader({ title, subtitle, onSeeAll, seeAllLabel, trailing, }: ExpressiveSectionHeaderProps): React.JSX.Element;

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    variant?: 'filled' | 'outlined';
    helperText?: string;
    errorText?: string;
    leadingIcon?: React.ReactNode;
    trailingIcon?: React.ReactNode;
}
declare function TextField({ label, variant, helperText, errorText, leadingIcon, trailingIcon, id: providedId, ...rest }: TextFieldProps): React.JSX.Element;
interface SearchFieldProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    ariaLabel?: string;
}
declare function SearchField({ value, onChange, placeholder, ariaLabel, }: SearchFieldProps): React.JSX.Element;
interface SelectOption {
    readonly value: string;
    readonly label: string;
}
interface SelectProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: readonly SelectOption[];
}
declare function Select({ label, value, onChange, options }: SelectProps): React.JSX.Element;
interface AutocompleteProps {
    label: string;
    options: readonly string[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}
declare function Autocomplete({ label, options, value, onChange, placeholder }: AutocompleteProps): React.JSX.Element;
interface CheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    disabled?: boolean;
}
declare function Checkbox({ checked, onChange, label, disabled }: CheckboxProps): React.JSX.Element;
interface RadioGroupProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: readonly SelectOption[];
}
declare function RadioGroup({ label, value, onChange, options }: RadioGroupProps): React.JSX.Element;
interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    disabled?: boolean;
}
declare function Switch({ checked, onChange, label, disabled }: SwitchProps): React.JSX.Element;
interface SliderProps {
    label: string;
    value: number;
    min?: number;
    max?: number;
    step?: number;
    onChange: (value: number) => void;
    formatValue?: (value: number) => string;
}
declare function Slider({ label, value, min, max, step, onChange, formatValue, }: SliderProps): React.JSX.Element;
declare function DatePicker({ label, value, onChange, }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}): React.JSX.Element;
declare function TimePicker({ label, value, onChange, }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}): React.JSX.Element;

interface LoadingIndicatorProps {
    size?: number;
    contained?: boolean;
    color?: string;
    containerColor?: string;
    shapes?: readonly ExpressiveShapeName[];
    label?: string;
}
declare function LoadingIndicator({ size, contained, color, containerColor, shapes, label, }: LoadingIndicatorProps): React.JSX.Element;
interface WavyProgressProps {
    variant?: 'linear' | 'circular';
    value?: number;
    height?: number;
    size?: number;
    thickness?: number;
    amplitude?: number;
    wavelength?: number;
    label?: string;
}
declare function WavyProgress({ variant, value, height, size, thickness, amplitude, wavelength, label, }: WavyProgressProps): React.JSX.Element;
interface ExpressiveSkeletonProps {
    width?: number | string;
    height?: number | string;
    radius?: number | string;
    className?: string;
    style?: React.CSSProperties;
}
declare function ExpressiveSkeleton({ width, height, radius, className, style, }: ExpressiveSkeletonProps): React.JSX.Element;
interface ExpressiveStateViewProps {
    icon?: React.ReactNode;
    title: string;
    description: string;
    isError?: boolean;
    actionLabel?: string;
    onAction?: () => void;
}
declare function ExpressiveStateView({ icon, title, description, isError, actionLabel, onAction, }: ExpressiveStateViewProps): React.JSX.Element;
interface SnackbarItem {
    readonly id: string;
    readonly message: string;
    readonly actionLabel?: string;
    readonly onAction?: () => void;
    readonly icon?: React.ReactNode;
    readonly durationMs?: number;
}
declare function ExpressiveSnackbarCard({ item, onDismiss, }: {
    item: SnackbarItem;
    onDismiss: () => void;
}): React.JSX.Element;
interface SnackbarContextValue {
    showSnackbar: (opts: Omit<SnackbarItem, 'id'>) => void;
    dismissSnackbar: (id: string) => void;
}
declare function SnackbarProvider({ children }: {
    children: React.ReactNode;
}): React.JSX.Element;
declare function useSnackbar(): SnackbarContextValue;
declare function Toast({ message, tone, }: {
    message: string;
    tone?: 'neutral' | 'success' | 'error';
}): React.JSX.Element;
interface DialogProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    dismissible?: boolean;
    children?: React.ReactNode;
    actions?: React.ReactNode;
}
declare function Dialog({ open, onClose, title, description, dismissible, children, actions, }: DialogProps): React.JSX.Element;
declare function useSheetDismiss(): (() => void) | null;
interface ExpressiveBottomSheetProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    ariaLabel?: string;
    dismissible?: boolean;
    children: React.ReactNode;
}
declare function ExpressiveBottomSheet({ open, onClose, title, ariaLabel, dismissible, children, }: ExpressiveBottomSheetProps): React.JSX.Element;
interface TooltipProps {
    content: string;
    children: React.ReactElement;
}
declare function Tooltip({ content, children }: TooltipProps): React.JSX.Element;
interface PopoverProps {
    trigger: React.ReactElement;
    ariaLabel?: string;
    children: React.ReactNode;
}
declare function Popover({ trigger, ariaLabel, children }: PopoverProps): React.JSX.Element;

interface SwipeActionSpec {
    readonly label: string;
    readonly icon: React.ReactNode;
    readonly containerColor?: string;
    readonly contentColor?: string;
    readonly removes?: boolean;
    readonly onTrigger: () => void;
}
interface SwipeActionRowProps {
    startAction?: SwipeActionSpec;
    endAction?: SwipeActionSpec;
    triggerThreshold?: number;
    borderRadius?: number | string;
    children: React.ReactNode;
}
declare function SwipeActionRow({ startAction, endAction, triggerThreshold, borderRadius, children, }: SwipeActionRowProps): React.JSX.Element;
interface ReorderableItem {
    readonly id: string;
    readonly label: string;
    readonly subtitle?: string;
}
declare function ReorderableList<T extends ReorderableItem>({ items, onReorder, renderItem, }: {
    items: readonly T[];
    onReorder: (next: T[]) => void;
    renderItem?: (item: T) => React.ReactNode;
}): React.JSX.Element;

export { Accordion, type AccordionItem, AdaptiveNavigationScaffold, type AdaptiveNavigationScaffoldProps, Autocomplete, type AutocompleteProps, Avatar, type AvatarProps, Badge, Breadcrumbs, Button, ButtonGroup, type ButtonGroupOption, type ButtonGroupProps, type ButtonProps, type ButtonSize, type ButtonVariant, Card, type CardProps, type CardVariant, Checkbox, type CheckboxProps, Chip, type ChipProps, DataTable, type DataTableColumn, type DataTableProps, DatePicker, Dialog, type DialogProps, Divider, type DockStyle, ExpressiveBottomSheet, type ExpressiveBottomSheetProps, ExpressiveCtaButton, type ExpressiveCtaButtonProps, ExpressiveSectionHeader, type ExpressiveSectionHeaderProps, ExpressiveSkeleton, type ExpressiveSkeletonProps, ExpressiveSnackbarCard, ExpressiveStateView, type ExpressiveStateViewProps, ExpressiveToggleChoice, type ExpressiveToggleChoiceProps, Fab, type FabProps, FloatingExpressiveDock, type FloatingExpressiveDockProps, FloatingToolbar, IconButton, type IconButtonProps, type IconButtonVariant, List, ListItem, type ListItemProps, LoadingIndicator, type LoadingIndicatorProps, type NavDestination, NavigationBar, NavigationDrawer, NavigationRail, Popover, type PopoverProps, RadioGroup, type RadioGroupProps, type ReorderableItem, ReorderableList, SearchField, type SearchFieldProps, SegmentedControl, type SegmentedControlProps, SegmentedListCard, type SegmentedListCardProps, Select, type SelectOption, type SelectProps, Slider, type SliderProps, type SnackbarItem, SnackbarProvider, SplitButton, type SplitButtonOption, type SplitButtonProps, SwipeActionRow, type SwipeActionRowProps, type SwipeActionSpec, Switch, type SwitchProps, type TabItem, Tabs, TextField, type TextFieldProps, TimePicker, Toast, TonalIconBadge, type TonalIconBadgeProps, Tooltip, type TooltipProps, TopAppBar, WavyProgress, type WavyProgressProps, useSheetDismiss, useSnackbar };
