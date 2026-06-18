import { Badge } from "@/components/ui/Badge";
import { Swords } from "lucide-react";

export const metadata = { title: "Arena" };

// Placeholder — full arena UI built in Phase 2
export default function ArenaPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <Badge variant="accent" className="mb-4 inline-flex">
        <Swords className="h-3 w-3" />
        Coming Soon
      </Badge>
      <h1 className="text-4xl font-bold text-foreground mt-2">Debate Arena</h1>
      <p className="text-foreground-secondary mt-4 max-w-md mx-auto">
        The live arena is under construction. Debate logic and real-time streaming
        will be wired up in the next phase.
      </p>
    </div>
  );
}
