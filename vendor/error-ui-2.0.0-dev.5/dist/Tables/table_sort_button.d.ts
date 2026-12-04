import { ReactNode } from 'react';
import { TableSortDirection, TableSortState } from './table.type';
export interface TableSortButtonProps {
    children: ReactNode;
    columnKey: string;
    sortLabel: string;
    sort?: TableSortState;
    initialDirection?: TableSortDirection;
    onSortChange?: (sort: TableSortState) => void;
    disabled?: boolean;
}
/** Controlled column ordering action shared by Table and composed native tables. */
export declare function TableSortButton({ children, columnKey, sortLabel, sort, initialDirection, onSortChange, disabled }: TableSortButtonProps): ReactNode;
