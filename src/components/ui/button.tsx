import { Loader2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-600 active:bg-brand-700 shadow-sm disabled:bg-brand/60",
  secondary: "bg-surface-2 text-foreground hover:bg-surface-3 border border-border",
  outline:
    "bg-transparent text-foreground hover:bg-surface-2 border border-border-strong",
  ghost: "bg-transparent text-muted hover:text-foreground hover:bg-surface-2",
  danger: "bg-danger text-white hover:opacity-90 shadow-sm",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-base gap-2 rounded-xl",
};

const base =
  "inline-flex items-center justify-center font-medium transition-colors duration-150 whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-70";

interface StyleProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  className?: string;
}

type ButtonProps = StyleProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type AnchorProps = StyleProps &
  React.ComponentProps<typeof Link> & { href: string };

export function Button(props: ButtonProps | AnchorProps) {
  if (props.href !== undefined) {
    const { variant = "primary", size = "md", className, loading, ...rest } =
      props as AnchorProps;
    void loading;
    return (
      <Link className={cn(base, VARIANTS[variant], SIZES[size], className)} {...rest} />
    );
  }

  const {
    variant = "primary",
    size = "md",
    className,
    loading,
    children,
    disabled,
    ...rest
  } = props as ButtonProps;
  return (
    <button
      className={cn(base, VARIANTS[variant], SIZES[size], className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
