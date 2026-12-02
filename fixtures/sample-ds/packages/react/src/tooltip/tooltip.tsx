export interface TooltipProps {
  /** Short, non-essential label shown on hover or focus. */
  label: string;
  /** Preferred side. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Exactly one focusable element that triggers the tooltip. */
  children: unknown;
}

/** Reveals a brief supplementary label for an interactive trigger. */
export function Tooltip({ label, side = 'top', children }: TooltipProps) {
  return <span role="tooltip" data-side={side} title={label}>{children as any}</span>;
}
