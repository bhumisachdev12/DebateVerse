import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

// Evaluated once at module load time on the server.
// Keeping it outside JSX prevents a hydration mismatch if this component
// is ever moved into a Client Component boundary.
const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          {/* Brand */}
          <div>
            <p className="font-semibold text-foreground">{APP_NAME}</p>
            <p className="text-xs text-muted mt-0.5">{APP_TAGLINE}</p>
          </div>

          {/* Links */}
          <nav className="flex items-center gap-6 text-sm text-muted" aria-label="Footer navigation">
            <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-border/50 text-xs text-muted-foreground">
          © {CURRENT_YEAR} {APP_NAME}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
