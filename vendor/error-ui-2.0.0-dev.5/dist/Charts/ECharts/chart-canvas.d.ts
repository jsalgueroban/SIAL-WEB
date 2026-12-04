import { ChartSelection } from './chart.type';
import { EChartsCoreOption } from 'echarts/core';
export default function EChartCanvas({ option, label, height, onSelect, onHover, highlight, selection: persistentSelection, replayKey, }: {
    option: EChartsCoreOption;
    label: string;
    height?: number;
    replayKey?: number;
    onSelect?: (selection: ChartSelection) => void;
    onHover?: (selection: ChartSelection | null) => void;
    highlight?: {
        categoryId?: string;
        seriesId?: string;
    };
    selection?: {
        categoryId?: string;
        seriesId?: string;
    };
}): import("react/jsx-runtime").JSX.Element;
