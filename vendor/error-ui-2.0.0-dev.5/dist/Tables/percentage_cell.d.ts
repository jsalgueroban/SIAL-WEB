import { ReactNode } from 'react';
export interface PercentageCellProps {
    value: number | null;
    label: string;
    supportingText?: ReactNode;
    locale?: string;
    maximumFractionDigits?: number;
}
export declare function PercentageCell({ value, label, supportingText, locale, maximumFractionDigits, }: PercentageCellProps): import("react/jsx-runtime").JSX.Element;
