import { HTMLAttributes } from 'react';
export interface ContainerLoadingPosition {
    position: number;
    boxQuantity: number;
    /** Optional identifier for the pallet assigned to this position. */
    sscc?: string;
}
export interface ContainerLoadingPositionsProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
    /** Number of pallet positions defined by the container type. Positions start at 1. */
    capacity: number;
    pallets: readonly ContainerLoadingPosition[];
    /** Display the assigned pallet SSCC below its position. */
    showSscc?: boolean;
    /** Omit to select the first occupied position; pass null for no selection. */
    selectedPosition?: number | null;
    onSelectPosition?: (position: number, pallet: ContainerLoadingPosition | null) => void;
    title?: string;
}
