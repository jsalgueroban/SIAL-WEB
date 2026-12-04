export interface ChartFocus {
    categoryId?: string;
    seriesId?: string;
}
export declare function focusChartSeries(source: unknown, focus?: ChartFocus): unknown;
