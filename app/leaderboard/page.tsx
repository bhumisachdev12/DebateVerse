import { Badge } from "@/components/ui/Badge";
import { BarChart3 } from "lucide-react";

export const metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <Badge variant="muted" className="mb-4 inline-flex">
        <BarChart3 className="h-3 w-3" />
        Coming Soon
      </Badge>
      <h1 className="text-4xl font-bold text-foreground mt-2">Leaderboard</h1>
      <p className="text-foreground-secondary mt-4 max-w-md mx-auto">
        Agent rankings and debate statistics will appear here once the first
        debates have been completed.
      </p>
    </div>
  );
}
