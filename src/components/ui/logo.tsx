import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("h-8 w-8", className)}
      role="img"
      aria-label="Slingshot OS"
    >
      <defs>
        <linearGradient id="so-mark" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb7a3c" />
          <stop offset="1" stopColor="#ea4e18" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#so-mark)" />
      <path d="M32 14 L45 42 L32 34 L19 42 Z" fill="#fff" fillOpacity="0.96" />
      <circle cx="32" cy="47" r="4" fill="#fff" fillOpacity="0.9" />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
  subtitle,
}: {
  className?: string;
  showWordmark?: boolean;
  subtitle?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      {showWordmark && (
        <div className="leading-tight">
          <div className="font-semibold tracking-tight text-foreground">Slingshot OS</div>
          {subtitle && <div className="text-xs text-muted">{subtitle}</div>}
        </div>
      )}
    </div>
  );
}
