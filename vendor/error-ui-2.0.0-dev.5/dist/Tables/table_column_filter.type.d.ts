export interface TableFilterOption {
    value: string;
    label: string;
}
export interface TableColumnFilterProps {
    label: string;
    options: readonly TableFilterOption[];
    /** null muestra todas las opciones; [] representa una selección vacía. */
    value: readonly string[] | null;
    onApply: (value: string[] | null) => void;
    disabled?: boolean;
    searchPlaceholder?: string;
    emptyText?: string;
    className?: string;
}
