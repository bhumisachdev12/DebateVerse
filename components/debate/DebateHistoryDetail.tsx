// ---------------------------------------------------------------------------
// DebateHistoryDetail — expanded view of a single saved debate.
// Reuses RoundSection and WinnerCard exactly as the live arena does.
// ---------------------------------------------------------------------------

import { RoundSection } from "./RoundSection";
import { WinnerCard } from "./WinnerCard";
import type { DebateHistoryEntry } from "@/types/debate";

interface DebateHistoryDetailProps {
  entry: DebateHistoryEntry;
}

export function DebateHistoryDetail({ entry }: DebateHistoryDetailProps) {
  return (
    <div className="pt-2 pb-1 space-y-6">
      <RoundSection
        roundNumber={1}
        type="opening"
        proContent={entry.rounds.round1.pro}
        conContent={entry.rounds.round1.con}
      />
      <RoundSection
        roundNumber={2}
        type="rebuttal"
        proContent={entry.rounds.round2.pro}
        conContent={entry.rounds.round2.con}
      />
      <RoundSection
        roundNumber={3}
        type="closing"
        proContent={entry.rounds.round3.pro}
        conContent={entry.rounds.round3.con}
      />
      <WinnerCard result={entry.judge} />
    </div>
  );
}
