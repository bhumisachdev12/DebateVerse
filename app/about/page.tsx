import { APP_NAME, APP_TAGLINE, APP_DESCRIPTION } from "@/lib/constants";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <h1 className="text-4xl font-bold text-foreground">{APP_NAME}</h1>
      <p className="text-accent-foreground font-medium mt-1">{APP_TAGLINE}</p>
      <p className="text-foreground-secondary mt-6 leading-relaxed">{APP_DESCRIPTION}</p>
    </div>
  );
}
