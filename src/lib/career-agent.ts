import { z } from "zod";
import { newFacts } from "./editor";
export const agentMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(z.object({ type: z.literal("text"), text: z.string() })),
  suggestion: z
    .object({
      text: z.string(),
      original: z.string(),
      recommendationId: z.string(),
      sources: z.array(z.string()),
    })
    .optional(),
});
export type AgentMessage = z.infer<typeof agentMessageSchema>;
export const agentMessagesSchema = z.array(agentMessageSchema);
export const agentAnswerSchema = z.object({ reply: z.string().min(1), draft: z.string() });
export function messageText(message: AgentMessage) {
  return message.parts.map((part) => part.text).join("\n");
}
export function groundedAgentDraft(text: string, sources: string[]) {
  return text.trim() && !newFacts(text, sources).length ? text.trim() : null;
}
/** Only the selected recommendation and recent conversation are sent, never the full CV. */
export function compactAgentContext(messages: AgentMessage[]) {
  return messages
    .slice(-8)
    .map((message) => ({ role: message.role, content: messageText(message).slice(0, 1600) }));
}
export async function resumeConversationKey(resume: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(resume));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
