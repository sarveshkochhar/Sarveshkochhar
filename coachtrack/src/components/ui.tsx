import type { ReactNode } from "react";

// Small shared style primitives so every screen reads as one system instead
// of one-off Tailwind strings per page.

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div
      className={cx(
        "rounded-xl border border-border bg-surface shadow-[var(--shadow-card)]",
        padded && "p-5",
        className
      )}
    >
      {children}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-[var(--color-border-soft)] text-ink-soft",
  primary: "bg-primary-soft text-[var(--color-primary-soft-text)]",
  success: "bg-success-soft text-[var(--color-success-soft-text)]",
  warning: "bg-warning-soft text-[var(--color-warning-soft-text)]",
  danger: "bg-danger-soft text-[var(--color-danger-soft-text)]",
} as const;

export type BadgeTone = keyof typeof badgeTones;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        badgeTones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

const buttonBase =
  "inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";

const buttonSizes = {
  sm: "px-3 py-1.5",
  md: "px-4 py-2",
};

const buttonVariants = {
  primary: "bg-primary text-white hover:bg-[var(--color-primary-hover)]",
  accent: "bg-accent text-white hover:bg-[var(--color-accent-hover)]",
  outline: "border border-border bg-surface text-ink hover:bg-[var(--color-border-soft)]",
  danger: "border border-[color:var(--color-danger)]/30 bg-danger-soft text-[var(--color-danger-soft-text)] hover:bg-danger/10",
  ghost: "text-ink-soft hover:bg-[var(--color-border-soft)]",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  className?: string;
} = {}) {
  return cx(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";
