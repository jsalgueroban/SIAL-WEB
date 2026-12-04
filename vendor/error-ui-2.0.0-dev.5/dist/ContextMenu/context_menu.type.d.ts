import { ReactNode } from 'react';
/** Acción del menú. Con `items` se convierte en un submenú en lugar de ejecutar `onSelect`. */
export interface ContextMenuItem {
    id: string;
    label: string;
    /** Segunda línea bajo la etiqueta, para datos que ayudan a elegir (por ejemplo, el proveedor de una bodega). */
    caption?: string;
    /**
     * Motivo por el que la entrada está deshabilitada. No se pinta en la lista: el menú
     * lo muestra cuando el usuario intenta elegir la entrada.
     */
    description?: string;
    icon?: ReactNode;
    /** Contenido al final de la fila, como un atajo o el valor actual. */
    trailing?: ReactNode;
    disabled?: boolean;
    /** Marca la entrada como opción elegida (muestra un check si no tiene ícono). */
    checked?: boolean;
    items?: ContextMenuEntry[];
    onSelect?: () => void;
    /** Mantiene el menú abierto tras elegir la entrada, por ejemplo para mostrar un panel propio. */
    keepOpen?: boolean;
}
export interface ContextMenuSeparator {
    type: "separator";
    id: string;
}
export type ContextMenuEntry = ContextMenuItem | ContextMenuSeparator;
export interface ContextMenuProps {
    /** Coordenadas del clic, relativas a la ventana (`event.clientX`, `event.clientY`). */
    x: number;
    y: number;
    items: ContextMenuEntry[];
    onClose: () => void;
    title?: ReactNode;
    subtitle?: ReactNode;
    /** Reemplaza la lista de acciones por un panel propio (un formulario corto, una confirmación). */
    children?: ReactNode;
    width?: number;
    ariaLabel?: string;
}
