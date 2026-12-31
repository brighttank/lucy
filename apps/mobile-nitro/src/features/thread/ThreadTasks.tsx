import { useAtomValue } from "@effect/atom-react";
import {
  findLatestTaskList,
  summarizeTaskList,
  taskStepStatusLabel,
  type TaskListPlan,
} from "@t3tools/client-runtime/task-list";
import type { ScopedThreadRef } from "@t3tools/contracts/environment";
import { msg } from "gt-i18n";
import { useState } from "react";
import { ScrollView, ScrollViewContent, Text, View } from "nitro-ui-renderer";

import { useMessages } from "../../i18n/messages.ts";
import { environmentThreadDetails } from "../../state/threads.ts";
import { Pressable } from "../../ui/Pressable.tsx";
import { useTheme } from "../../ui/theme.ts";

export function ThreadTasks({ threadRef }: { readonly threadRef: ScopedThreadRef }) {
  const plan = useAtomValue(
    environmentThreadDetails.structureValueAtom(threadRef, findLatestTaskList),
  );
  return plan === null ? null : <TaskList key={plan.id} plan={plan} />;
}

function TaskList({ plan }: { readonly plan: TaskListPlan }) {
  const m = useMessages();
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const { done, current } = summarizeTaskList(plan);
  const total = plan.steps.length;
  return (
    <View
      layout={{ marginHorizontal: 12, paddingHorizontal: 12 }}
      style={{ background: theme.groupedCard, cornerRadius: 12, cornerCurve: "continuous" }}
    >
      <Pressable
        accessibilityTitle={
          expanded
            ? m(msg`Collapse tasks, ${{ done }} of ${{ total }} completed`)
            : m(msg`Expand tasks, ${{ done }} of ${{ total }} completed`)
        }
        layout={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 }}
        onPress={() => setExpanded(!expanded)}
      >
        <Text fontSize={14} color={theme.foreground}>
          {m(msg("Tasks"))}
        </Text>
        <Text fontSize={14} color={theme.muted} numberOfLines={1} layout={{ flex: 1 }}>
          {expanded ? "" : (current?.text ?? m(msg("All done")))}
        </Text>
        {!expanded && current ? (
          <Text fontSize={12} color={theme.muted}>
            {m(taskStepStatusLabel[current.status])}
          </Text>
        ) : null}
        <Text fontSize={12} color={theme.muted}>
          {`${done}/${total}`}
        </Text>
      </Pressable>
      {expanded ? (
        <ScrollView layout={{ flex: undefined, maxHeight: 160 }}>
          <ScrollViewContent layout={{ gap: 8, paddingBottom: 12 }}>
            {plan.steps.map((step) => (
              <View key={step.id} layout={{ flexDirection: "row", gap: 12 }}>
                <Text fontSize={14} color={theme.foreground} layout={{ flex: 1 }}>
                  {step.text}
                </Text>
                <Text fontSize={12} color={theme.muted}>
                  {m(taskStepStatusLabel[step.status])}
                </Text>
              </View>
            ))}
          </ScrollViewContent>
        </ScrollView>
      ) : null}
    </View>
  );
}
