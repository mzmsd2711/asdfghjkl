import { Fragment, useEffect, useRef } from "react";
import { ChevronRight, Phone } from "lucide-react";
import type { Item } from "../../schema";
import { XAvatar } from "../../skins/x-account";

export function XDirectMessages({
  items,
  conversation,
  onOpen,
}: {
  items: Item[];
  conversation: string | null;
  onOpen: (title: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = scroller.current;
    if (conversation && element) element.scrollTop = element.scrollHeight;
  }, [conversation]);

  if (!conversation) {
    const threadMap = new Map<string, Item[]>();
    for (const item of items) {
      const bucket = threadMap.get(item.title) ?? [];
      bucket.push(item);
      threadMap.set(item.title, bucket);
    }
    const threads = [...threadMap.entries()]
      .map(([title, messages]) => ({
        title,
        messages,
        last: [...messages].sort((a, b) => b.time.localeCompare(a.time))[0],
      }))
      .sort((a, b) => b.last.time.localeCompare(a.last.time));

    return (
      <div className="kzxfd x-dm-list" aria-label="私信列表">
        {threads.length === 0 && <p className="mymy-empty">暂无私信</p>}
        {threads.map(({ title, messages, last }) => {
          const contact = messages.find((item) => !item.outgoing);
          return (
            <button key={title} className="x-dm-thread" onClick={() => onOpen(title)}>
              <XAvatar name={contact?.sender ?? title} handle={contact?.meta.handle} />
              <span>
                <b>{title}</b>
                <small>{last?.kind === "call" ? "语音通话" : last?.body}</small>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  const messages = items
    .filter((item) => item.title === conversation)
    .sort((a, b) => a.time.localeCompare(b.time));
  return (
    <div className="kzxfd x-dm-body" ref={scroller} aria-label="加密聊天记录">
      {messages.map((item, index) => {
        // A call belongs to the day it began, even if it ended after midnight.
        const shownAt = item.meta.startedAt || item.time;
        const previous = messages[index - 1];
        const date = shownAt.slice(0, 10);
        const previousDate = previous &&
          (previous.meta.startedAt || previous.time).slice(0, 10);
        const isCall = item.kind === "call";

        return (
          <Fragment key={item.id}>
            {date !== previousDate && <p className="x-dm-date">{date}</p>}
            <div className={`x-dm-message${item.outgoing ? " outgoing" : ""}`}>
              {isCall ? (
                <div className="x-dm-call">
                  <Phone size={16} aria-hidden="true" />
                  <div>
                    <b>{item.body}</b>
                    <small>{shownAt.slice(-5)} – {item.time.slice(-5)}</small>
                    {date !== item.time.slice(0, 10) && <small>于次日结束</small>}
                  </div>
                </div>
              ) : (
                <>
                  <div className="x-dm-bubble">{item.body}</div>
                  <small>{item.time.slice(-5)}</small>
                </>
              )}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
