import { TableFilterOption } from './table_column_filter.type';
import { TableContextMenuItem } from './table_context_menu.type';
export declare function resolveTableFilterSelection(options: readonly TableFilterOption[], selected: readonly string[]): string[] | null;
export declare function resolveTableMenuLevel(items: readonly TableContextMenuItem[], trail: readonly string[], fallbackLabel: string): {
    items: readonly TableContextMenuItem[];
    label: string;
};
