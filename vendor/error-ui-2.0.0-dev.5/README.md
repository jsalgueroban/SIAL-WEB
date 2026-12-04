# Banasan UI

Libreria web de componentes React para interfaces SIAL.

## Instalacion

```bash
pnpm add @banasandev/banasan-ui
```

## Uso

```tsx
import { Button, TextInput } from "@banasandev/banasan-ui";
import "@banasandev/banasan-ui/style.css";

export function Example() {
  return (
    <form>
      <TextInput label="Nombre" placeholder="Nombre" />
      <Button type="submit">Guardar</Button>
    </form>
  );
}
```

## Alcance

Esta libreria publica componentes web. Los componentes moviles se manejaran en una libreria separada.

## Peer dependencies

El proyecto consumidor debe instalar React. React DOM y ECharts se declaran como peers opcionales segun los componentes usados.

Para usar `SialChart`, instala `echarts@^6.1.0` en el proyecto consumidor e importa el componente desde `@banasandev/banasan-ui/charts`. Conserva la importación de `@banasandev/banasan-ui/style.css` para los estilos.

## Desarrollo

```bash
pnpm install
pnpm dev
pnpm build
```

La documentacion local se levanta con `pnpm dev` y queda disponible en la URL que indique Vite.

### Inserción lateral navideña

`ChristmasCandyCane` admite `placement="top" | "sides"` (default: `top`). `sides` coloca dos bastones parcialmente insertados en los laterales del contenedor, sin reservar espacio superior. `anchorOffset` sigue aplicando a `top`; `sides` usa dos posiciones proporcionales a la altura. Mantener margen lateral y comprobar la superficie consumidora. `motion` conserva reactive/paused/none y respeta movimiento reducido.

### Graficas

Las graficas de barras y lineas usan `SialChart` desde `@banasandev/banasan-ui/charts`. Los exports anteriores `BarChart` y `LineChart` se retiraron; sus rutas de catalogo redirigen a `/echarts-pilot`. Esta retirada rompe esos imports y debe publicarse con una version mayor. `Timeline` se conserva para historiales de eventos en SIAL.

La variante `new-year` de `SialIsotype` también se retira. Los consumidores deben utilizar `default` o `christmas`; ambas conservan su representación. Esta limpieza no modifica `Timeline`, `FlowTimeline` ni el entrypoint `./charts`.

## Gráficas reutilizables

`SialChartPanel`, `SialChart` y `sialChartPalettes` se consumen desde `@banasandev/banasan-ui/charts`. El catálogo de 19 tipos se organiza por propósito y comparte personalización, movimiento, selección y accesibilidad. Consulta [el contrato del sistema de gráficas](docs/media-data-components/chart-system.md).

## Controles compartidos de consulta

`TableSortButton` expone la misma acción que utiliza `Table` para encabezados de
tablas nativas. Recibe `columnKey`, `sortLabel`, `sort`, `initialDirection` y
`onSortChange`; permanece deshabilitado sin un manejador o al recibir `disabled`.
El consumidor conserva la consulta, el alcance del ordenamiento y la paginación.

`FilterToolbar` alinea los campos y las acciones según la altura real de sus
etiquetas. El consumidor compone los controles como hijos y conserva sus valores,
etiquetas, identificadores y eventos.

Con `showSscc`, `ContainerLoadingPositions` presenta posición y cajas en la fila
superior y el SSCC debajo. Conserva selección controlada, botones nativos,
navegación por teclado y la presentación existente cuando `showSscc` es falso.

## Fichas de lectura y fotografías

`KeyValueGrid` conserva `variant="cards"` por defecto. Usar `variant="plain"`
para fichas sin recuadros, etiquetas con su capitalización original y valores de
lectura normal. `columns` admite de una a cuatro columnas; cada dato plano expone
un par semántico `dt`/`dd`. Las agrupaciones y los títulos pertenecen a la vista.

`EvidenceViewer` conserva `presentation="inline"` por defecto. La variante
`gallery` muestra una fotografía principal, metadatos y navegación, con apertura
integrada en un visor de pantalla completa. El visor permite zoom con rueda o
teclas `+`/`-`, restablecer con `0`, arrastre acotado, flechas para cambiar de foto
y Escape para cerrar y devolver el foco. `metadata` recibe pares con `key`,
`label` y `value`; `maxZoom` y `loop` son opcionales. Para la presentación
controlada `fullscreen`, el consumidor administra `open` y `onClose`.
Las imágenes ausentes o fallidas muestran un estado explícito.
