// ---------------------------------------------------------------------------
// DebateService
//
// This is the application service layer — it sits between the UI / API routes
// and the actual AI/data integrations. Keeping this abstraction means we can
// swap out OpenAI for another provider without touching any UI code.
//
// All methods are stubs for now. They will be implemented in future phases.
// ---------------------------------------------------------------------------

import type { Debate, CreateDebateInput, DebateVerdict } from "@/types";

export class DebateService {
  /**
   * Creates a new debate session.
   * Will: initialise agents, persist to DB, return a Debate object.
   */
  async createDebate(_input: CreateDebateInput): Promise<Debate> {
    throw new Error("DebateService.createDebate not yet implemented");
  }

  /**
   * Fetches an existing debate by ID.
   */
  async getDebate(_id: string): Promise<Debate | null> {
    // TODO: implement in Phase 2 — query database by ID
    return null;
  }

  /**
   * Returns a paginated list of past debates.
   */
  async listDebates(_page?: number): Promise<Debate[]> {
    // TODO: implement in Phase 2 — paginated query
    return [];
  }

  /**
   * Runs the next round of an in-progress debate.
   * Will: call each agent, collect messages, persist them.
   */
  async runRound(_debateId: string): Promise<void> {
    throw new Error("DebateService.runRound not yet implemented");
  }

  /**
   * Invokes the judge agent and returns a verdict.
   */
  async judgeDebate(_debateId: string): Promise<DebateVerdict> {
    throw new Error("DebateService.judgeDebate not yet implemented");
  }
}

// Singleton export — import this instance throughout the app
export const debateService = new DebateService();
