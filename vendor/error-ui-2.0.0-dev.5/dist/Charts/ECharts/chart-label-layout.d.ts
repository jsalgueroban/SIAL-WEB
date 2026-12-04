import { EChartsType } from 'echarts/core';
/** Keep category labels in one ordered column so collision handling cannot detach a value from its point. */
export declare function layoutVisibleLineLabels(source: unknown, chart: Pick<EChartsType, "convertToPixel" | "getWidth" | "getHeight" | "getOption">): unknown;
