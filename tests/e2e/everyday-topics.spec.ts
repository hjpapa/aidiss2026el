import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("each new topic can create a session and receive a debate response", async ({ request }, testInfo) => {
  const gradeBand = testInfo.project.name === "chromium" ? "g34" : "g56";
  for (const topicId of ["ai-friend-memory", "ai-translation-voice", "ai-lunch-prediction", "ai-class-art"]) {
    const headers = { "x-forwarded-for": `test-${randomUUID()}` };
    const setup = { gradeBand, topicId, learnerPetId: "lumi", opponentPetId: "hari", initialStance: "a" };
    const created = await request.post("/api/sessions", {
      data: { setup },
      headers,
    });
    expect(created.ok(), await created.text()).toBe(true);
    const session = await created.json();
    const response = await request.post("/api/chat", { headers, data: {
      sessionId: session.sessionId, token: session.token, setup,
      state: session.state, stateVersion: session.stateVersion, stateProof: session.stateProof,
      requestId: randomUUID(), recentMessages: [],
      message: "AI는 지난 기록에서 규칙을 찾아 답을 예상하므로 새로운 상황에서는 틀릴 수도 있어요.",
    } });
    expect(response.ok(), await response.text()).toBe(true);
    const turn = await response.json();
    expect(turn.opponentMessage.content.length).toBeGreaterThan(10);
    expect(turn.stateVersion).toBe(1);
  }
});
