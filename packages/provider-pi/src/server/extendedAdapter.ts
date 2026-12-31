import type { OrchestrationV2ProviderCapabilities } from "@t3tools/contracts/orchestrationV2";
import * as Effect from "effect/Effect";

import { piExtendedClient } from "../client.ts";
import { makePiAdapter, makePiAdapterDriver, type PiAdapterOptions } from "./adapter.ts";
import { PiProviderCapabilities } from "./capabilities.ts";

// These targets require extension support before an adapter or session can advertise them.
export const PiExtendedTargetCapabilities = {
  ...PiProviderCapabilities,
  sessions: {
    ...PiProviderCapabilities.sessions,
    // Route load, events, Stop, and unload by thread on the shared connection.
    supportsMultipleProviderThreadsPerSession: true,
  },
  threads: {
    ...PiProviderCapabilities.threads,
    // Fork a completed boundary while the source or its parent keeps running.
    canForkWhileSourceRunning: true,
    canForkFromSubagentThread: true,
  },
  turns: {
    ...PiProviderCapabilities.turns,
    // Track extension turn IDs and implement resumeTurn without sending a new prompt.
    exposesNativeTurnId: true,
    supportsNativeResume: true,
    // Keep steers attached during compaction and support interrupt-and-restart delivery.
    activeSteeringDuringCompaction: true,
    supportsSteeringByInterruptRestart: true,
  },
  streaming: {
    ...PiProviderCapabilities.streaming,
    streamsPlanText: true,
  },
  tools: {
    ...PiProviderCapabilities.tools,
    // Bridge dynamic tool callbacks and implement awaitBackgroundTasks.
    supportsDynamicToolCallbacks: true,
    supportsBackgroundWait: true,
  },
  planning: {
    ...PiProviderCapabilities.planning,
    // Accept Plan mode and translate plan text, step updates, and item IDs from the extension.
    emitsPlanUpdated: true,
    emitsTodoList: true,
    emitsProposedPlan: true,
    planDeltasHaveItemIds: true,
  },
  subagents: {
    ...PiProviderCapabilities.subagents,
    // Resolve child thread IDs and wire subagentOutcome, stopSubagent, and child forks.
    exposesSubagentThreadIds: true,
    canWaitForSubagents: true,
    canCloseSubagents: true,
    canForkSubagentThread: true,
  },
  context: {
    ...PiProviderCapabilities.context,
    // Deliver system/developer context by role and return provider-generated handoff summaries.
    acceptsSystemContext: true,
    acceptsDeveloperContext: true,
    canGenerateSummaries: true,
  },
  checkpointing: {
    ...PiProviderCapabilities.checkpointing,
    // Track nested conversation boundaries for checkpoint and rollback.
    supportsNestedCheckpointScopes: true,
  },
  identity: {
    ...PiProviderCapabilities.identity,
    nativeTurnIds: "strong",
  },
} satisfies OrchestrationV2ProviderCapabilities;

export const makePiExtendedAdapter = Effect.fn("makePiExtendedAdapter")(function (
  options: PiAdapterOptions,
) {
  return makePiAdapter({
    ...options,
    driver: piExtendedClient.driverKind,
    subagentsBridge: true,
    tasksBridge: true,
  });
});

export const PiExtendedAdapterDriver = makePiAdapterDriver(
  piExtendedClient.driverKind,
  makePiExtendedAdapter,
);
