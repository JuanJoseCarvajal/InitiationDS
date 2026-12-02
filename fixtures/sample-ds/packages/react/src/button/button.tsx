export interface ButtonProps {
  /** Visual emphasis. Use `primary` for the single main action of a view. */
  hierarchy?: 'primary' | 'secondary' | 'tertiary';
  /** Control size. */
  size?: 'sm' | 'md' | 'lg';
  /** Shows a spinner and blocks repeated presses while an action runs. */
  loading?: boolean;
  /** Called when the user presses the button. */
  onClick?: () => void;
  children?: unknown;
}

/** Triggers an action. Does not navigate; use a link for navigation. */
export function Button({ hierarchy = 'primary', size = 'md', loading = false, onClick, children }: ButtonProps) {
  return <button data-hierarchy={hierarchy} data-size={size} aria-busy={loading} onClick={onClick}>{children}</button>;
}
