import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

// ---------------------------------------------------------------------------
// Button variants following a design-token approach.
// Adding a new variant is a single entry in the `variants` map — no new CSS.
// ---------------------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables interaction */
  isLoading?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent hover:bg-accent-hover text-white shadow-glow-accent " +
    "hover:shadow-[0_0_32px_-4px_#6d5acd99] transition-all duration-200",
  secondary:
    "bg-background-elevated border border-border hover:border-accent/50 " +
    "text-foreground hover:text-accent-foreground transition-colors duration-200",
  ghost:
    "text-muted hover:text-foreground hover:bg-background-elevated " +
    "transition-colors duration-200",
  outline:
    "border border-accent/50 text-accent hover:bg-accent-muted " +
    "transition-colors duration-200",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
  lg: "px-7 py-3.5 text-base rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          // Base styles
          "inline-flex items-center justify-center gap-2 font-medium",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <span
            className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
