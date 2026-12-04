import { ReactNode } from 'react';
export type FeedbackPanelProps = {
    open: boolean;
    title: string;
    children: ReactNode;
    onDismiss: () => void;
    dismissLabel?: string;
} & ({
    mode?: "notice";
    onConfirm?: never;
    confirmLabel?: never;
} | {
    mode: "confirm";
    onConfirm: () => void;
    confirmLabel?: string;
});
export declare function FeedbackPanel(props: FeedbackPanelProps): import("react/jsx-runtime").JSX.Element;
