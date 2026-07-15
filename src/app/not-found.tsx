import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-dvh">
      <PublicHeader />
      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-28 text-center">
        <p className="text-5xl font-semibold tracking-tight text-brand">404</p>
        <h1 className="mt-3 text-xl font-semibold text-foreground">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The page or link you&apos;re looking for doesn&apos;t exist or may have expired.
        </p>
        <Button href="/" variant="secondary" className="mt-6">
          Back to home
        </Button>
      </main>
    </div>
  );
}
