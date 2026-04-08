"use client";

import { MessageGroup } from "@/components/chat/message-group";
import { groupMessages } from "@/lib/group-messages";
import type { Message } from "@/types/messages";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useRef } from "react";

type MessageListProps = {
  messages: Message[];
};

const MessageList = ({ messages }: MessageListProps) => {
  const groupedMessages = groupMessages(messages);

  const parentRef = useRef(null);

  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: groupedMessages.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    measureElement: (el) => el.getBoundingClientRect().height,
  });

  useEffect(() => {
    if (groupedMessages.length === 0) return;
    rowVirtualizer.scrollToIndex(groupedMessages.length - 1, { align: "end" });
  }, [groupedMessages.length, rowVirtualizer]);

  return (
    <div ref={parentRef} className="h-full overflow-y-auto">
      <div style={{ minHeight: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1 }} />
      <div
        style={{
          height: rowVirtualizer.getTotalSize(),
          position: "relative",
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const group = groupedMessages[virtualRow.index];

          return (
            <div
              key={group.id}
              data-index={virtualRow.index}
              ref={rowVirtualizer.measureElement}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              <MessageGroup group={group} />
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

export { MessageList };
