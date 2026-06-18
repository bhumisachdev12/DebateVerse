import { HeroSection } from "@/components/sections/HeroSection";
import { DebateArena } from "@/components/debate/DebateArena";
import { FeaturesSection } from "@/components/sections/FeaturesSection";

// ---------------------------------------------------------------------------
// Home page (/)
//
// Composition order:
//   1. HeroSection    — unchanged: brand, tagline, stats (Server Component)
//   2. DebateArena    — new: topic input + agent cards + status (Client Component)
//   3. FeaturesSection — unchanged: feature pillars (Server Component)
//
// DebateArena is a Client Component boundary. Everything above and below
// it remains pure server-rendered static HTML.
// ---------------------------------------------------------------------------
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DebateArena />
      <FeaturesSection />
    </>
  );
}
