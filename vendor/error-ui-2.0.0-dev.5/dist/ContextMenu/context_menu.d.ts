import { ContextMenuProps } from './context_menu.type';
/**
 * Menú contextual al estilo de una hoja de cálculo: cada entrada hace una sola cosa,
 * con submenús, separadores y entradas marcadas. Se monta donde el consumidor lo
 * renderiza (normalmente al recibir un `contextmenu`) y se cierra con `onClose`.
 */
export declare function ContextMenu({ x, y, items, onClose, title, subtitle, children, width, ariaLabel }: ContextMenuProps): React.ReactNode;
