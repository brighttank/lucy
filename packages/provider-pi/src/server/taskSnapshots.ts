import { TrimmedNonEmptyString } from "@t3tools/contracts/baseSchemas";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

const TaskSnapshot = Schema.Struct({
  version: Schema.Literal(1),
  sessionId: TrimmedNonEmptyString,
  sessionFile: Schema.NonEmptyString,
  executing: Schema.Boolean,
  tasks: Schema.Array(
    Schema.Struct({
      id: TrimmedNonEmptyString,
      subject: Schema.String,
      status: Schema.Literals(["pending", "in_progress", "completed"]),
    }),
  ),
});

export type TaskSnapshot = typeof TaskSnapshot.Type;

const decodeSnapshot = Schema.decodeUnknownOption(Schema.fromJsonString(TaskSnapshot));

export function decodePiTaskSnapshot(text: string): TaskSnapshot | undefined {
  if (text.length > 2 * 1024 * 1024) return;
  const snapshot = Option.getOrUndefined(decodeSnapshot(text));
  if (!snapshot || new Set(snapshot.tasks.map(({ id }) => id)).size !== snapshot.tasks.length) {
    return;
  }
  return snapshot;
}

export function samePiTaskList(previous: TaskSnapshot, next: TaskSnapshot): boolean {
  return (
    previous.sessionId === next.sessionId &&
    previous.tasks.length === next.tasks.length &&
    previous.tasks.every((task, index) => {
      const current = next.tasks[index];
      return (
        current?.id === task.id &&
        current.subject === task.subject &&
        current.status === task.status
      );
    })
  );
}
