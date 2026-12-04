import { ReactNode } from 'react';
import { ChartSelection } from './chart.type';
import { ChartKind, GenericChartData } from './generic-data';
import { ChartSettings } from './generic-options';
export interface SialChartProps {
    data: GenericChartData;
    kind: ChartKind;
    label: string;
    height?: number;
    center?: ReactNode;
    highlight?: {
        categoryId?: string;
        seriesId?: string;
    };
    selection?: {
        categoryId?: string;
        seriesId?: string;
    };
    valuesPresentation?: "disclosure" | "screen-reader";
    settings?: Partial<ChartSettings>;
    status?: "ready" | "loading" | "error";
    errorMessage?: string;
    replayKey?: number;
    onSelect?: (selection: ChartSelection) => void;
    onHover?: (selection: ChartSelection | null) => void;
}
export declare function SialChart({ data, kind, label, height, center, highlight, selection, valuesPresentation, settings, status, errorMessage, replayKey, onSelect, onHover, }: SialChartProps): import("react/jsx-runtime").JSX.Element;
