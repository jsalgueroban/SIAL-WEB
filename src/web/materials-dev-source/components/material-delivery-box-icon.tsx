type Props = { size?: number; animate?: boolean };

export function MaterialDeliveryBoxIcon({ size = 24, animate = false }: Props) {
  return (
    <svg
      data-icon="delivery-box"
      data-animate={animate || undefined}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m4 7 8-4 8 4-8 4Z" />
      <path d="M4 7v10l8 4 8-4V7M12 11v10" />
      <path d="m8 15 2 2 5-5" />
    </svg>
  );
}
