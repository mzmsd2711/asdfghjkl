import { describe, it, expect } from "vitest";
import { createWork } from "./demo";
import {
  dispatch,
  choose,
  testCondition,
  visible,
  validateGraph,
  isMutedNotification,
} from "./engine";
import { initialRuntime, validateWork, safeMedia } from "./schema";
import { parseChat, parseCsv } from "./chat";
import { registry } from "./registry";
describe("story progression", () => {
  it("reveals clue, unlocks photo and reaches exactly one selected ending", () => {
    const w = createWork();
    const original = initialRuntime(w);
    const started = dispatch(w, original, "start");
    expect(started.notifications).toHaveLength(1);
    expect(visible(w.data.photos[0], started)).toBe(false);
    const read = dispatch(w, started, "read", "note-clue");
    expect(read.clues).toContain("ticket");
    expect(visible(w.data.photos[0], read)).toBe(true);
    expect(read.choices).toHaveLength(2);
    const result = choose(w, read, "good");
    expect(result.endings).toHaveLength(1);
    expect(result.endings[0]).toContain("雨停了");
    expect(original.clues).toEqual([]);
    expect(w.variables.found).toBe(false);
  });
  it("keeps pending choices during exploration and rejects unoffered choices", () => {
    const w = createWork();
    const s = dispatch(w, initialRuntime(w), "read", "note-clue");
    expect(dispatch(w, s, "openApp", "photos").choices).toHaveLength(2);
    expect(choose(w, s, "start")).toEqual(s);
  });
  it("prevents repeated effects and bounds cycles", () => {
    const w = createWork();
    w.nodes[0].next = ["start"];
    const s = dispatch(w, initialRuntime(w), "start");
    expect(s.notifications).toHaveLength(1);
    expect(dispatch(w, s, "start").notifications).toHaveLength(1);
    expect(validateGraph(w.nodes).some((e) => e.includes("自环"))).toBe(true);
  });
  it("supports typed AND/OR/NOT and scoped conditions", () => {
    const w = createWork(),
      s = initialRuntime(w);
    s.variables.score = 5;
    s.clues = ["ticket"];
    expect(testCondition({ key: "score", op: "gt", value: 4 }, s)).toBe(true);
    expect(
      testCondition({ key: "clue:ticket", op: "eq", value: true }, s),
    ).toBe(true);
    w.nodes[0].conditions = [{ key: "found", op: "eq", value: true }];
    expect(dispatch(w, s, "start").notifications).toHaveLength(0);
    w.nodes[0].logic = "not";
    expect(dispatch(w, s, "start").notifications).toHaveLength(1);
  });
  it("detects broken references and unreachable nodes", () => {
    const w = createWork();
    w.nodes.push({
      ...w.nodes[0],
      id: "orphan",
      type: "action",
      event: "",
      next: ["missing"],
    });
    expect(validateGraph(w.nodes).join()).toContain("missing");
    expect(validateGraph(w.nodes).join()).toContain("不可达");
  });
  it("free exploration bypasses story effects", () => {
    const w = createWork();
    w.mode = "explore";
    expect(dispatch(w, initialRuntime(w), "start").notifications).toEqual([]);
  });
  it("mutes X and Threads notices in story actions", () => {
    const w = createWork();
    w.nodes[0].actions = [
      { type: "notification", key: "", value: "X:LJw (@FerisRain) 喜欢了你的帖子：1" },
      { type: "notification", key: "", value: "Threads: 有人回复了你" },
      { type: "notification", key: "", value: "微信:四代-橹橹: 哥哥" },
    ];
    expect(dispatch(w, initialRuntime(w), "start").notifications).toEqual([
      "微信:四代-橹橹: 哥哥",
    ]);
    expect(isMutedNotification("X:有人喜欢了你的帖子")).toBe(true);
    expect(isMutedNotification("Threads:有人回复了你")).toBe(true);
    expect(isMutedNotification("微信:收到一条消息")).toBe(false);
  });

  it("timestamps incoming messages with the current phone clock", () => {
    const w = createWork();
    const s = initialRuntime(w);
    s.time = "21:39";
    w.nodes[0].actions = [
      { type: "incomingMessage", key: "wechat", value: "哥哥，怎么挂断了？" },
    ];
    const result = dispatch(w, s, "start");
    expect(result.messages.wechat[0].time).toBe("21:39");
    expect(result.messages.wechat[0].meta.timeSeparator).toBe("true");
  });

  it("records an unanswered X call in encrypted DMs without a system notification", () => {
    const w = createWork();
    w.nodes[0].actions = [
      { type: "missedCall", key: "Feris", value: "X 加密通话" },
    ];
    const s = dispatch(w, initialRuntime(w), "start");
    expect(s.messages.twitter).toHaveLength(1);
    expect(s.messages.twitter[0].title).toBe("LJw");
    expect(s.messages.twitter[0].kind).toBe("call");
    expect(s.messages.twitter[0].folder).toBe("私信");
    expect(s.messages.twitter[0].body).toBe("未接语音通话");
    expect(s.messages.twitter[0].meta.status).toBe("未接");
    expect(s.notifications).toEqual([]);
  });
  it("records an ended X call as a centered call bubble before follow-up DMs", () => {
    const w = createWork();
    w.phone.date = "2026-09-02";
    w.phone.time = "21:38";
    w.nodes = [
      {
        id: "x-call-ended-unexposed",
        label: "X加密通话提前结束",
        type: "event",
        event: "callEnded",
        target: "x-encrypted",
        conditions: [],
        logic: "and",
        actions: [{ type: "callRecord", key: "twitter", value: "通话结束" }],
        next: [],
        once: true,
        x: 0,
        y: 0,
      },
    ];
    const s = initialRuntime(w);
    s.date = "2026-09-02";
    s.time = "21:38";
    s.elapsedMs = 180000;
    s.variables.xCallStartedAt = "2026-09-02 21:37";
    const result = dispatch(w, s, "callEnded", "x-encrypted");
    const record = result.messages.twitter[0];
    expect(record.body).toBe("通话结束");
    expect(record.kind).toBe("call");
    expect(record.folder).toBe("私信");
    expect(record.time).toBe("2026-09-02 21:38");
    expect(record.meta.startedAt).toBe("2026-09-02 21:37");
    expect(record.meta.status).toBe("已结束");
  });

  it("captures the start time when an encrypted X call is answered", () => {
    const w = createWork();
    const s = initialRuntime(w);
    s.date = "2026-09-02";
    s.time = "21:37";
    const result = dispatch(w, s, "callAnswered", "x-encrypted");
    expect(result.variables.xCallStartedAt).toBe("2026-09-02 21:37");
  });

  it("preserves save state through JSON roundtrip", () => {
    const w = createWork();
    const s = dispatch(w, initialRuntime(w), "read", "note-clue");
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});
describe("import and schema safety", () => {
  it("validates version and rejects invalid structures", () => {
    const w = createWork();
    expect(validateWork(w).formatVersion).toBe(1);
    expect(() => validateWork({ ...w, formatVersion: 2 })).toThrow();
    expect(() => validateWork({ ...w, phone: {} })).toThrow();
  });
  it("rejects executable and remote media", () => {
    expect(safeMedia("javascript:alert(1)")).toBe("");
    expect(safeMedia("data:image/svg+xml;base64,PHN2Zz4=")).toBe("");
    expect(safeMedia("https://example.com/image.png")).toBe("");
    expect(safeMedia("data:image/png;base64,YQ==")).not.toBe("");
  });
  it("parses script and explains invalid lines", () => {
    const r = parseChat(
      "[2026-09-01 08:30] 小林：你到学校了吗？\n[2026-09-01 08:31] 我：快到了\ninvalid",
    );
    expect(r.items).toHaveLength(2);
    expect(r.items[1].outgoing).toBe(true);
    expect(r.errors[0]).toContain("第 3 行");
  });
  it("handles quoted CSV and multiline message fields", () => {
    const r = parseCsv(
      'time,sender,body\n09:41,小林,"你好,世界\n第二行"\n09:42,我,收到',
    );
    expect(r.errors).toEqual([]);
    expect(r.items).toHaveLength(2);
    expect(r.items[0].body).toBe("你好,世界\n第二行");
    expect(parseCsv("a,b,c\n1,2,3").errors).toHaveLength(1);
  });
  it("registers all 47 named apps with editable story data", () => {
    const w = createWork();
    expect(registry).toHaveLength(49);
    for (const a of registry) {
      expect(w.apps.some((x) => x.id === a.id)).toBe(true);
      expect(w.data[a.id].length).toBeGreaterThan(0);
      expect(a.tabs.length).toBeGreaterThan(0);
    }
  });
});
