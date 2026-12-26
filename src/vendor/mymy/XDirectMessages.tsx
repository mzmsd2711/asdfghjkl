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
  }, [conversation, items.length]);

  if (!conversation) {
    const messages = [...items].sort((a, b) => b.time.localeCompare(a.time));
    const latest = messages[0];
    const contact = messages.find((item) => !item.outgoing);
    const title = "LJw";

    return (
      <div className="kzxfd x-dm-list" aria-label="私信列表">
        {messages.length === 0 ? (
          <p className="mymy-empty">暂无私信</p>
        ) : (
          <button
            key={title}
            className="x-dm-thread"
            onClick={() => onOpen(title)}
          >
            <XAvatar
              name={contact?.sender ?? "LJw"}
              handle={contact?.meta.handle ?? "@FerisRain"}
            />
            <span>
              <b>{title}</b>
              <small>
                {latest?.kind === "call"
                  ? latest.meta.status === "未接" ? "未接语音通话" : "语音通话"
                  : latest?.body}
              </small>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  const messages = [...items].sort((a, b) => a.time.localeCompare(b.time));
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
                <div className={`x-dm-call${item.meta.status === "未接" ? " missed" : ""}`}>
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
