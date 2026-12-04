export interface TableContextMenuItem {
    id: string;
    label: string;
    onSelect?: () => void;
    disabled?: boolean;
    children?: readonly TableContextMenuItem[];
}
export interface TableContextMenuPosition {
    x: number;
    y: number;
}
export interface TableContextMenuProps {
    open: boolean;
    position: TableContextMenuPosition;
    items: readonly TableContextMenuItem[];
    onClose: () => void;
    label: string;
    returnFocusTo?: HTMLElement | null;
}
