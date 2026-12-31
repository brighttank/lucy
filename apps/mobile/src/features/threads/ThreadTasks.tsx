import {
  findLatestTaskList,
  summarizeTaskList,
  taskStepStatusLabel,
  type TaskListPlan,
} from "@t3tools/client-runtime/task-list";
import type { ScopedThreadRef } from "@t3tools/contracts/environment";
import { useGT, useMessages } from "gt-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { useThreadStructureValue } from "../../state/use-thread-detail";

export function ThreadTasks({ threadRef }: { readonly threadRef: ScopedThreadRef | null }) {
  const plan = useThreadStructureValue(threadRef, findLatestTaskList);
  return plan === null ? null : <TaskList key={plan.id} plan={plan} />;
}

function TaskList({ plan }: { readonly plan: TaskListPlan }) {
  const gt = useGT();
  const m = useMessages();
  const [expanded, setExpanded] = useState(false);
  const { done, current } = summarizeTaskList(plan);
  return (
    <View className="mx-3 rounded-xl bg-secondary px-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={
          expanded
            ? gt`Collapse tasks, ${{ done }} of ${{ total: plan.steps.length }} completed`
            : gt`Expand tasks, ${{ done }} of ${{ total: plan.steps.length }} completed`
        }
        className="min-h-11 flex-row items-center gap-2"
        onPress={() => setExpanded(!expanded)}
      >
        <Text className="text-sm font-medium text-foreground">{gt`Tasks`}</Text>
        <Text className="flex-1 text-sm text-muted-foreground" numberOfLines={1}>
          {expanded ? "" : (current?.text ?? gt`All done`)}
        </Text>
        {!expanded && current ? (
          <Text className="text-xs text-muted-foreground">
            {m(taskStepStatusLabel[current.status])}
          </Text>
        ) : null}
        <Text className="text-xs tabular-nums text-muted-foreground">
          {done}/{plan.steps.length}
        </Text>
      </Pressable>
      {expanded ? (
        <View className="gap-2 pb-3">
          {plan.steps.map((step) => (
            <View key={step.id} className="flex-row items-start gap-3">
              <Text className="flex-1 text-sm text-foreground">{step.text}</Text>
              <Text className="text-xs text-muted-foreground">
                {m(taskStepStatusLabel[step.status])}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
