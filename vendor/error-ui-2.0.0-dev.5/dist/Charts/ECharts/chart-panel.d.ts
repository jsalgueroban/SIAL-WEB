import { ReactNode } from 'react';
import { SialChartProps } from './sial-chart';
import { ChartSelection } from './chart.type';
export interface SialChartPanelProps extends Omit<SialChartProps, "label" | "selection"> {
    title: string;
    description?: string;
    label?: string;
    summary?: {
        value: ReactNode;
        label: string;
    };
    footer?: ReactNode;
    selection?: ChartSelection | null;
    onSelectionChange?: (selection: ChartSelection | null) => void;
}
export declare function SialChartPanel({ title, description, label, summary, footer, data, kind, settings, onSelect, onHover, valuesPresentation, selection: controlledSelection, onSelectionChange, ...props }: SialChartPanelProps): import("react/jsx-runtime").JSX.Element;
