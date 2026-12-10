import type { AIService } from "./types";
import { DemoAIService } from "./demo-engine";

/**
 * Chooses the assistant implementation. Only the DEMO engine ships with the prototype.
 * To connect a real model: implement AIService in e.g. `llm-service.ts` (server-only,
 * reading AI_API_KEY from process.env), ground it on the database through tool calls,
 * and return it here when AI_PROVIDER is set. Never expose the key to the client.
 */
export function getAIService(): AIService {
  const provider = process.env.AI_PROVIDER;
  if (provider && provider !== "demo") {
    console.warn(`[ai] AI_PROVIDER="${provider}" is set but no adapter is implemented yet — using DEMO engine.`);
  }
  return new DemoAIService();
}
