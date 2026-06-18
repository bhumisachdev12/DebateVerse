import Link from "next/link";
import { APP_NAME, NAV_LINKS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

// ---------------------------------------------------------------------------
// Header — sticky top nav with glassmorphism backdrop.
// Kept as a Server Component (no interactivity needed at this level).
// Mobile menu will be added as a separate client component later.
// ---------------------------------------------------------------------------

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 backdrop-blur-xl bg-background/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            {/* Logo mark — two opposed triangles symbolising debate sides */}
            <span className="relative flex h-7 w-7" aria-hidden="true">
              <span className="absolute inset-0 rounded-md bg-accent opacity-80 group-hover:opacity-100 transition-opacity" />
              <span className="absolute inset-[3px] rounded-sm bg-background" />
              <span className="absolute inset-[5px] rounded-[2px] bg-accent opacity-60" />
            </span>
            <span className="font-semibold text-foreground tracking-tight text-lg">
              {APP_NAME}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 text-sm text-muted hover:text-foreground rounded-lg hover:bg-background-elevated transition-colors duration-150"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
              Sign in
            </Button>
            <Button size="sm">
              Start Debate
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
