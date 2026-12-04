export interface ContextMenuSize {
    width: number;
    height: number;
}
export interface ContextMenuViewport {
    width: number;
    height: number;
}
/**
 * Ubica el menú en el punto del clic sin salirse de la ventana: si no cabe hacia
 * la derecha se pega al borde, y si no cabe hacia abajo se abre hacia arriba.
 */
export declare function getContextMenuPosition(point: {
    x: number;
    y: number;
}, size: ContextMenuSize, viewport: ContextMenuViewport): {
    left: number;
    top: number;
};
/** Lado hacia el que abre un submenú: a la derecha de su entrada, salvo que no quepa. */
export declare function getSubmenuSide(anchor: {
    left: number;
    right: number;
}, submenuWidth: number, viewportWidth: number): "left" | "right";
/** Desplazamiento vertical que necesita un submenú para no salirse por abajo de la ventana. */
export declare function getSubmenuOffset(rect: {
    top: number;
    bottom: number;
}, viewportHeight: number): number;
