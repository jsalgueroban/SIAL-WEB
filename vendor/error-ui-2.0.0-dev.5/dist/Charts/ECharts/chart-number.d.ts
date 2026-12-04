export interface AnimatedChartNumberProps {
    value: number;
    motion?: boolean;
    replayKey?: number;
    maximumFractionDigits?: number;
    suffix?: string;
}
export declare function AnimatedChartNumber({ value, motion, replayKey, maximumFractionDigits, suffix, }: AnimatedChartNumberProps): import("react/jsx-runtime").JSX.Element;
