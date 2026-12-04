import { IconButtonsProps } from '../button.type';
export interface NotificationBellProps extends Omit<IconButtonsProps, "children" | "variant"> {
    "aria-label": string;
    unreadCount: number;
    tone?: "info" | "warning" | "error";
    /** Change only when a new notification arrives. */
    arrivalKey?: string | number;
}
export declare function NotificationBell({ unreadCount, tone, arrivalKey, type, ...buttonProps }: NotificationBellProps): import("react/jsx-runtime").JSX.Element;
