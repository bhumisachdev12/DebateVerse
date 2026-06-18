// loading.tsx — root Suspense fallback.
// Next.js App Router automatically wraps page content in a Suspense boundary
// and shows this component while the page segment is streaming.
// Without this file, users see a blank screen during server-side data fetches.

export default function RootLoading() {
  return (
    <div
      className="flex items-center justify-center min-h-[60vh]"
      aria-label="Loading"
      role="status"
    >
      <span className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
    </div>
  );
}
