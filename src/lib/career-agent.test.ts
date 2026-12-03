import { expect, it } from "vitest";
import { compactAgentContext, groundedAgentDraft, type AgentMessage } from "./career-agent";
it("rejects an invented outcome in an agent draft", () => {
  expect(groundedAgentDraft("Increased conversion by 35%", ["Redesigned checkout"])).toBeNull();
});
it("allows metrics explicitly supplied by the candidate", () => {
  expect(groundedAgentDraft("Increased conversion by 35%", ["I increased conversion by 35%"])).toBe("Increased conversion by 35%");
});
it("sends only eight recent messages with bounded context", () => {
  const messages: AgentMessage[] = Array.from({ length: 12 }, (_, i) => ({ id: String(i), role: "user", parts: [{ type: "text", text: `${i}:` + "x".repeat(2000) }] }));
  const context = compactAgentContext(messages);
  expect(context).toHaveLength(8);
  expect(context[0]?.content.startsWith("4:")).toBe(true);
  expect(context.every((message) => message.content.length === 1600)).toBe(true);
});