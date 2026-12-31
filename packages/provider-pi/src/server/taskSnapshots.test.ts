import { describe, expect, it } from "vite-plus/test";
import { decodePiTaskSnapshot } from "./taskSnapshots.ts";

describe("decodePiTaskSnapshot", () => {
  const snapshot = {
    version: 1,
    sessionId: "session-id",
    sessionFile: "/tmp/session.jsonl",
    executing: false,
    tasks: [{ id: "1", subject: "Inspect the project", status: "in_progress" }],
  };

  it("decodes complete and empty snapshots", () => {
    expect(decodePiTaskSnapshot(JSON.stringify(snapshot))).toEqual(snapshot);
    expect(decodePiTaskSnapshot(JSON.stringify({ ...snapshot, tasks: [] }))?.tasks).toEqual([]);
  });

  it("rejects malformed or incompatible snapshots", () => {
    for (const payload of [
      "not JSON",
      JSON.stringify({ ...snapshot, version: 2 }),
      JSON.stringify({ ...snapshot, sessionId: "" }),
      JSON.stringify({ ...snapshot, tasks: [{ ...snapshot.tasks[0], status: "deleted" }] }),
      JSON.stringify({ ...snapshot, tasks: [...snapshot.tasks, ...snapshot.tasks] }),
    ])
      expect(decodePiTaskSnapshot(payload)).toBeUndefined();
  });
});
