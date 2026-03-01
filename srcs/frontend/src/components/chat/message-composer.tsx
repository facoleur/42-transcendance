"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

type MessageComposerProps = {
  channelName: string;
  onSend: (text: string) => void;
};

export const MessageComposer = ({
  channelName,
  onSend,
}: MessageComposerProps) => {
  const t = useTranslations("chat");
  const inputRef = useRef<HTMLInputElement>(null);

  const [message, setMessage] = useState<string>("");

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      setMessage(""); // Clear input after sending
    }
  };

  // Allow sending message when "Enter" is pressed in the input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className="bg-background border-base-300 flex w-full items-center justify-between border p-px"
      onClick={() => inputRef.current?.focus()}
    >
      <Input
        type="text"
        value={message}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setMessage(e.target.value)
        }
        placeholder={t("messagePlaceholder", { channelName })}
        className="h-full w-full border-none p-0 hover:border-none focus:border-none"
        onKeyDown={handleKeyDown}
      />
      <Button onClick={handleSend}>{t("sendMessage")}</Button>
    </div>
  );
};
