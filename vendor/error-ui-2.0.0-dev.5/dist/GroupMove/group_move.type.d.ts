import { ReactNode } from 'react';
export interface GroupMoveItem {
    id: string;
    label: string;
    description?: ReactNode;
    icon?: ReactNode;
    badge?: ReactNode;
    detail?: ReactNode;
    dragPreview?: {
        icon?: ReactNode;
        label?: string;
    };
    disabled?: boolean;
}
export interface GroupMoveGroup {
    id: string;
    label: string;
    items: GroupMoveItem[];
    eyebrow?: string;
    /** Texto bajo el título, como una nota del grupo. */
    description?: ReactNode;
    disabled?: boolean;
    emptyText?: string;
    /** Contenido al final del encabezado, junto al conteo. */
    action?: ReactNode;
    moveAll?: {
        toGroupId: string;
        label: string;
    };
    moveHereLabel?: (count: number) => string;
}
export interface GroupMoveEvent {
    itemId: string;
    fromGroupId: string;
    toGroupId: string;
}
export interface GroupMoveItemContextMenuEvent {
    itemId: string;
    groupId: string;
    x: number;
    y: number;
}
export interface GroupMoveGroupContextMenuEvent {
    groupId: string;
    x: number;
    y: number;
}
export interface GroupMoveManyEvent {
    itemIds: string[];
    fromGroupId: string;
    toGroupId: string;
}
export interface GroupMoveProps {
    groups: GroupMoveGroup[];
    onMove: (event: GroupMoveEvent) => void;
    onMoveMany?: (event: GroupMoveManyEvent) => void;
    /** Return `false` to block a move, or a message to block it and show the reason on the destination group. */
    canMove?: (event: GroupMoveEvent) => boolean | string;
    /** When provided, right-clicking an item opens the consumer's menu instead of the browser's. */
    onItemContextMenu?: (event: GroupMoveItemContextMenuEvent) => void;
    /** When provided, right-clicking a group outside its items opens the consumer's menu. */
    onGroupContextMenu?: (event: GroupMoveGroupContextMenuEvent) => void;
    label?: string;
    disabled?: boolean;
    /** CSS color used for blocked destinations and the invalid drag preview. */
    invalidColor?: string;
}
