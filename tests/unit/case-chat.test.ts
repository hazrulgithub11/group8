import { describe, expect, it } from "vitest";

import { GET, POST } from "@/app/api/case-chat/[id]/route";

const context = (id: string) => ({ params: Promise.resolve({ id }) });
const post = (id: string, body: unknown) =>
  POST(
    new Request("http://test", { method: "POST", body: JSON.stringify(body) }),
    context(id),
  );
const read = async (id: string) =>
  (await GET(new Request("http://test"), context(id))).json();

describe("case chat", () => {
  it("shares messages between both sides, and only within the case", async () => {
    await post("Q-1042", { from: "UNDERWRITER", text: " Is the fryer new? " });
    await post("Q-1042", { from: "AGENT", text: "Yes" });

    expect(await read("Q-1042")).toMatchObject([
      { from: "UNDERWRITER", text: "Is the fryer new?" },
      { from: "AGENT", text: "Yes" },
    ]);
    expect(await read("Q-1044")).toEqual([]);
  });

  it("rejects empty messages, unknown senders and unknown cases", async () => {
    expect((await post("Q-1044", { from: "AGENT", text: " " })).status).toBe(
      400,
    );
    expect((await post("Q-1044", { from: "X", text: "Hi" })).status).toBe(400);
    expect((await post("nope", { from: "AGENT", text: "Hi" })).status).toBe(
      404,
    );
  });
});
