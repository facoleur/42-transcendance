import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Message } from "@/types/messages";

vi.mock("@/hooks/messages/use-messages");

// MessageList uses react-virtual which requires real layout measurements;
// mock it to avoid jsdom sizing issues while still testing Chat's logic.
vi.mock("@/components/chat/message-list", () => ({
  MessageList: ({ messages }: { messages: Message[] }) => (
    <ul data-testid="message-list">
      {messages.map((m) => (
        <li key={m.id} data-testid="message-item">
          {m.text}
        </li>
      ))}
    </ul>
  ),
}));

import { useMessages } from "@/hooks/messages/use-messages";
import { Chat } from "@/components/chat/chat";

const mockUseMessages = vi.mocked(useMessages);

function makeMockMessages(count: number): Message[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `msg-${i}`,
    text: `Message ${i}`,
    userId: "user-1",
    channelId: "ch-1",
    createdAt: new Date().toISOString(),
    user: {
      id: "user-1",
      username: "alice",
      email: "alice@example.com",
      avatar: null,
      bio: null,
    },
  }));
}

beforeEach(() => {
  vi.clearAllMocks();
  mockUseMessages.mockReturnValue({
    messages: [],
    isLoading: false,
    sendMessage: vi.fn(),
  });
});

describe("Chat", () => {
  describe("empty state", () => {
    it("renders the EmptyChat component when there are no messages", () => {
      mockUseMessages.mockReturnValue({
        messages: [],
        isLoading: false,
        sendMessage: vi.fn(),
      });
      render(<Chat channelName="general" channelId="ch-1" channelType="text" />);

      // EmptyChat renders the channel title via translation key
      expect(screen.getByText("emptyChannel.title")).toBeInTheDocument();
    });

    it("renders the empty DM description for dm channel type", () => {
      mockUseMessages.mockReturnValue({
        messages: [],
        isLoading: false,
        sendMessage: vi.fn(),
      });
      render(<Chat channelName="alice" channelId="dm-1" channelType="dm" />);

      expect(screen.getByText("emptyDm.description")).toBeInTheDocument();
    });
  });

  describe("message list", () => {
    it("renders MessageList when there are messages", () => {
      mockUseMessages.mockReturnValue({
        messages: makeMockMessages(3),
        isLoading: false,
        sendMessage: vi.fn(),
      });
      render(<Chat channelName="general" channelId="ch-1" channelType="text" />);

      expect(screen.getByTestId("message-list")).toBeInTheDocument();
    });

    it("does not render MessageList when there are no messages", () => {
      render(<Chat channelName="general" channelId="ch-1" channelType="text" />);

      expect(screen.queryByTestId("message-list")).not.toBeInTheDocument();
    });

    it("passes all messages to MessageList", () => {
      const messages = makeMockMessages(3);
      mockUseMessages.mockReturnValue({
        messages,
        isLoading: false,
        sendMessage: vi.fn(),
      });
      render(<Chat channelName="general" channelId="ch-1" channelType="text" />);

      expect(screen.getAllByTestId("message-item")).toHaveLength(3);
    });
  });

  describe("channel header", () => {
    it("renders the channel name in the header", () => {
      render(<Chat channelName="announcements" channelId="ch-1" channelType="text" />);

      expect(screen.getByText("announcements")).toBeInTheDocument();
    });
  });

  describe("composer integration", () => {
    it("renders the message composer", () => {
      render(<Chat channelName="general" channelId="ch-1" channelType="text" />);

      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("calls sendMessage when a message is submitted via the composer", async () => {
      const sendMessage = vi.fn();
      mockUseMessages.mockReturnValue({
        messages: [],
        isLoading: false,
        sendMessage,
      });
      render(<Chat channelName="general" channelId="ch-1" channelType="text" />);

      await userEvent.type(screen.getByRole("textbox"), "hello{Enter}");

      expect(sendMessage).toHaveBeenCalledOnce();
      expect(sendMessage).toHaveBeenCalledWith("hello");
    });

    it("passes the channelId to useMessages", () => {
      render(<Chat channelName="general" channelId="ch-xyz" channelType="text" />);
      expect(mockUseMessages).toHaveBeenCalledWith("ch-xyz");
    });
  });
});
