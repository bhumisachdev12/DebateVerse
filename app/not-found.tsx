import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <p className="text-7xl font-bold text-foreground-tertiary select-none">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-foreground">Page not found</h1>
      <p className="mt-2 text-foreground-secondary max-w-sm">
        This page does not exist or has been moved.
      </p>
      <Link href="/" className="mt-8">
        <Button variant="secondary" size="md">Back to home</Button>
      </Link>
    </div>
  );
}
