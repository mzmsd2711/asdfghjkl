import type { Action, Condition, Runtime, StoryNode, Work } from "./schema";
import { makeItem } from "./schema";

export function isMutedNotification(value: string): boolean {
  const separator = value.search(/[:：]/);
  const sender = (separator < 0 ? value : value.slice(0, separator)).trim();
  return /^(?:X|Threads?)$/i.test(sender);
}
export function testCondition(c: Condition, s: Runtime): boolean {
  const [scope, ...rest] = c.key.split(":");
  const key = rest.join(":");
  const lists: Record<string, string[]> = {
    visited: s.visited,
    read: s.read,
    clue: s.clues,
    unlocked: s.unlocked,
    completed: s.completed,
  };
  const actual =
    scope === "ui"
      ? s.ui?.[rest[0]]?.[rest.slice(1).join(":")]
      : lists[scope]
        ? lists[scope].includes(key)
        : s.variables[c.key];
  switch (c.op) {
    case "eq":
      return actual === c.value;
    case "neq":
      return actual !== c.value;
    case "gt":
      return typeof actual === "number" && actual > Number(c.value);
    case "lt":
      return typeof actual === "number" && actual < Number(c.value);
    case "includes":
      return String(actual ?? "").includes(String(c.value));
  }
}
function apply(a: Action, s: Runtime, w: Work) {
  switch (a.type) {
    case "date":
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(a.value))) s.date = String(a.value);
      break;
    case "variable":
      s.variables[a.key] = a.value;
      break;
    case "unlock":
      if (!s.unlocked.includes(a.key)) s.unlocked.push(a.key);
      break;
    case "hide":
      if (!s.hidden.includes(a.key)) s.hidden.push(a.key);
      break;
    case "notification": {
      const message = String(a.value).trim();
      if (!isMutedNotification(message)) s.notifications.push(message);
      break;
    }
    case "call":
      s.notifications.push(`${String(a.value)} 来电`);
      s.incomingCall = {
        caller: String(a.value),
        target: a.key,
        status: "ringing",
      };
      break;
    case "missedCall": {
      if (s.incomingCall?.target === "x-encrypted") s.incomingCall = null;
      const id = `x-missed-call-${Math.floor(s.elapsedMs ?? 0)}`;
      const records = s.messages.twitter ?? [];
      if (!records.some((item) => item.id === id)) {
        s.messages.twitter = [
          ...records,
          makeItem({
            id,
            title: "LJw",
            body: "未接语音通话",
            sender: "LJw",
            avatar: "./images/wanglujie-avatar.jpg",
            time: `${s.date ?? "2026-09-02"} ${s.time}`,
            kind: "call",
            folder: "私信",
            outgoing: false,
            read: true,
            meta: {
              handle: "@FerisRain",
              status: "未接",
              callStatus: "missed",
            },
          }),
        ];
      }
      break;
    }
    case "callRecord": {
      const currentTime = `${s.date ?? w.phone.date ?? "2026-09-02"} ${s.time}`;
      const startedAt =
        typeof s.variables.xCallStartedAt === "string" && s.variables.xCallStartedAt
          ? s.variables.xCallStartedAt
          : currentTime;
      const records = s.messages[a.key] ?? [];
      const id = `x-call-record-${Math.floor(s.elapsedMs ?? 0)}-${records.length}`;
      if (!records.some((item) => item.id === id)) {
        s.messages[a.key] = [
          ...records,
          makeItem({
            id,
            title: "LJw",
            body: String(a.value),
            sender: "LJw",
            avatar: "./images/wanglujie-avatar.jpg",
            time: currentTime,
            kind: "call",
            folder: "私信",
            outgoing: false,
            read: true,
            meta: {
              handle: "@FerisRain",
              status: "已结束",
              callStatus: "ended",
              startedAt,
            },
          }),
        ];
      }
      break;
    }
    case "clue":
      if (!s.clues.includes(a.key)) s.clues.push(a.key);
      break;
    case "time":
      s.time = String(a.value);
      s.clockRemainderMs = 0;
      break;
    case "ending":
      if (!s.endings.includes(String(a.value))) s.endings.push(String(a.value));
      break;
    case "choice":
      if (!s.choices.some((c) => c.target === a.key))
        s.choices.push({ label: String(a.value), target: a.key });
      break;
    case "message":
      s.messages[a.key] = [
        ...(s.messages[a.key] ?? []),
        makeItem({
          id: `event-${a.key}-${s.completed.length}-${s.messages[a.key]?.length ?? 0}`,
          title: "新消息",
          sender: w.phone.owner,
          body: String(a.value),
        }),
      ];
      break;
    case "incomingMessage":
      s.messages[a.key] = [
        ...(s.messages[a.key] ?? []),
        makeItem({
          id: `event-incoming-${a.key}-${s.completed.length}-${s.messages[a.key]?.length ?? 0}`,
          title: "四代-橹橹",
          sender: "四代-橹橹",
          avatar: "./images/wanglujie-avatar.jpg",
          body: String(a.value),
          time: s.time,
          outgoing: false,
          meta: { senderId: "wanglujie", chatId: "wechat-wanglujie", dynamicIncoming: "true", timeSeparator: String(a.value) === "哥哥，怎么挂断了？" ? "true" : "false" },
        }),
      ];
      break;
    case "directMessage": {
      const existing = [
        ...(w.data.twitter ?? []),
        ...(s.messages.twitter ?? []),
      ].filter((item) => item.folder === "私信");
      const currentTime = `${s.date ?? w.phone.date} ${s.time}`;
      const latestTime = [...existing.map((item) => item.time), currentTime]
        .sort()
        .at(-1)!;
      const timestamp = new Date(`${latestTime.replace(" ", "T")}:00Z`);
      timestamp.setUTCMinutes(timestamp.getUTCMinutes() + 1);
      const time = timestamp.toISOString().slice(0, 16).replace("T", " ");
      s.messages.twitter = [
        ...(s.messages.twitter ?? []),
        makeItem({
          id: `event-direct-twitter-${s.completed.length}-${s.messages.twitter?.length ?? 0}`,
          title: "LJw",
          sender: "LJw",
          avatar: "./images/wanglujie-avatar.jpg",
          body: String(a.value),
          time,
          folder: "私信",
          outgoing: false,
          read: false,
          meta: { handle: "@FerisRain" },
        }),
      ];
      break;
    }
  }
}
function runQueue(
  w: Work,
  s: Runtime,
  event: string,
  target: string,
  queue: string[],
  resuming = new Set<string>(),
) {
  const seen = new Set<string>();
  let steps = 0;
  while (queue.length && steps++ < 200) {
    const id = queue.shift()!;
    const n = w.nodes.find((n) => n.id === id);
    if (!n || seen.has(id) || (n.once && s.completed.includes(id))) continue;
    seen.add(id);
    const conditions = n.conditions.map((c) => testCondition(c, s));
    const pass =
      n.logic === "or"
        ? conditions.some(Boolean)
        : n.logic === "not"
          ? !conditions.every(Boolean)
          : conditions.every(Boolean);
    if (!pass) continue;
    if (n.type === "delay" && !resuming.has(id)) {
      s.scheduled ??= [];
      if (!s.scheduled.some((t) => t.nodeId === id))
        s.scheduled.push({
          nodeId: id,
          due: (s.elapsedMs ?? 0) + (n.delayMs ?? 1000),
        });
      s.trace.push(`delay:${n.delayMs ?? 1000}ms → ${n.label}`);
      continue;
    }
    if (!s.completed.includes(id)) s.completed.push(id);
    s.trace.push(`${event}:${target} → ${n.label}`);
    for (const a of n.actions) {
      const previous =
        a.type === "variable"
          ? s.variables[a.key]
          : a.type === "time"
            ? s.time
            : undefined;
      apply(a, s, w);
      if (a.type === "variable" && previous !== s.variables[a.key])
        queue.push(
          ...w.nodes
            .filter(
              (n) =>
                n.event === "variable" && (!n.target || n.target === a.key),
            )
            .map((n) => n.id),
        );
      if (a.type === "time" && previous !== s.time)
        queue.push(
          ...w.nodes
            .filter(
              (n) => n.event === "time" && (!n.target || n.target === s.time),
            )
            .map((n) => n.id),
        );
    }
    if (
      n.type === "ending" &&
      !n.actions.some((a) => a.type === "ending") &&
      !s.endings.includes(n.label)
    )
      s.endings.push(n.label);
    if (n.type === "choice") {
      for (const id of n.next)
        if (!s.choices.some((c) => c.target === id))
          s.choices.push({
            label: w.nodes.find((n) => n.id === id)?.label ?? id,
            target: id,
          });
    } else queue.push(...n.next);
  }
  s.trace = s.trace.slice(-100);
  return s;
}
export function dispatch(
  w: Work,
  previous: Runtime,
  event: string,
  target = "",
): Runtime {
  const s = structuredClone(previous);
  if (event === "choose") s.choices = [];
  if (event === "openApp" && !s.visited.includes(target))
    s.visited.push(target);
  if (event === "read" && !s.read.includes(target)) s.read.push(target);
  if (event === "callAnswered" && target === "x-encrypted")
    s.variables.xCallStartedAt = `${s.date ?? w.phone.date ?? "2026-09-02"} ${s.time}`;
  if (w.mode === "explore") return s;
  const queue = w.nodes
    .filter(
      (n) =>
        (n.type === "start" && event === "start") ||
        (n.event === event && (!n.target || n.target === target)),
    )
    .map((n) => n.id);
  return runQueue(w, s, event, target, queue);
}
export function advance(
  w: Work,
  previous: Runtime,
  milliseconds: number,
): Runtime {
  const s = structuredClone(previous);
  const delta = Number.isFinite(milliseconds)
    ? Math.max(0, Math.min(milliseconds, 86400000))
    : 0;
  const end = (s.elapsedMs ?? 0) + delta;
  s.elapsedMs ??= 0;
  s.clockRemainderMs ??= 0;
  s.scheduled ??= [];
  let resumes = 0;
  while (true) {
    s.scheduled.sort((a, b) => a.due - b.due);
    const due =
      w.mode !== "explore" && resumes < 200 ? s.scheduled[0] : undefined;
    const clockAt = s.elapsedMs + 60000 - s.clockRemainderMs;
    const next = Math.min(
      end,
      clockAt,
      due ? Math.max(s.elapsedMs, due.due) : Infinity,
    );
    s.clockRemainderMs += next - s.elapsedMs;
    s.elapsedMs = next;
    if (s.clockRemainderMs >= 60000) {
      s.clockRemainderMs -= 60000;
      const match = s.time.match(/^(\d{1,2}):(\d{2})$/);
      if (match) {
        const value = (Number(match[1]) * 60 + Number(match[2]) + 1) % 1440;
        s.time =
          String(Math.floor(value / 60)).padStart(2, "0") +
          ":" +
          String(value % 60).padStart(2, "0");
        if (w.mode !== "explore")
          runQueue(
            w,
            s,
            "time",
            s.time,
            w.nodes
              .filter(
                (n) => n.event === "time" && (!n.target || n.target === s.time),
              )
              .map((n) => n.id),
          );
      }
    }
    if (due && due.due <= s.elapsedMs) {
      s.scheduled.splice(s.scheduled.indexOf(due), 1);
      resumes++;
      runQueue(w, s, "timer", due.nodeId, [due.nodeId], new Set([due.nodeId]));
      continue;
    }
    if (s.elapsedMs >= end) break;
  }
  return s;
}
export function choose(w: Work, s: Runtime, id: string) {
  const node = w.nodes.find((n) => n.id === id);
  if (!node || !s.choices.some((c) => c.target === id)) return s;
  return dispatch(
    {
      ...w,
      nodes: w.nodes.map((n) =>
        n.id === id ? { ...n, event: "choose", target: id } : n,
      ),
    },
    s,
    "choose",
    id,
  );
}
export function validateGraph(nodes: StoryNode[]) {
  const errors: string[] = [];
  for (const n of nodes) {
    for (const id of n.next)
      if (!nodes.some((x) => x.id === id))
        errors.push(`${n.label} 引用了不存在的节点 ${id}`);
    if (n.next.includes(n.id))
      errors.push(`${n.label} 存在自环（运行时会阻止循环）`);
  }
  const reachable = new Set<string>();
  const visit = (id: string) => {
    if (reachable.has(id)) return;
    reachable.add(id);
    nodes.find((n) => n.id === id)?.next.forEach(visit);
  };
  nodes
    .filter((n) => n.type === "start" || n.event)
    .forEach((n) => visit(n.id));
  nodes
    .filter((n) => n.type !== "comment" && !reachable.has(n.id))
    .forEach((n) => errors.push(`${n.label} 不可达`));
  return errors;
}
export function visible(
  item: { id: string; hidden: boolean; unlock: string },
  s: Runtime,
) {
  return (
    !s.hidden.includes(item.id) &&
    (!item.hidden || s.unlocked.includes(item.id)) &&
    (!item.unlock ||
      testCondition({ key: item.unlock, op: "eq", value: true }, s))
  );
}
