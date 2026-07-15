import Link from "next/link";
import { LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function PublicHeader({ tagline }: { tagline?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark className="h-7 w-7" />
          <span className="font-semibold tracking-tight text-foreground">Slingshot OS</span>
          {tagline && (
            <span className="ml-2 hidden text-sm text-muted sm:inline">· {tagline}</span>
          )}
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
