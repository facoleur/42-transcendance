import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MessageComposer } from "@/components/chat/message-composer";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("MessageComposer", () => {
  describe("rendering", () => {
    it("renders the text input", () => {
      render(<MessageComposer channelName="general" onSend={vi.fn()} />);
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("renders the send button", () => {
      render(<MessageComposer channelName="general" onSend={vi.fn()} />);
      // useTranslations mock returns the key
      expect(screen.getByRole("button", { name: "sendMessage" })).toBeInTheDocument();
    });

    it("renders the placeholder", () => {
      render(<MessageComposer channelName="general" onSend={vi.fn()} />);
      // useTranslations mock returns the key, ignoring the interpolation arg
      expect(screen.getByPlaceholderText("messagePlaceholder")).toBeInTheDocument();
    });
  });

  describe("typing", () => {
    it("updates the input value as user types", async () => {
      render(<MessageComposer channelName="general" onSend={vi.fn()} />);

      await userEvent.type(screen.getByRole("textbox"), "hello");

      expect(screen.getByRole("textbox")).toHaveValue("hello");
    });
  });

  describe("send button", () => {
    it("calls onSend with the current message when Send is clicked", async () => {
      const onSend = vi.fn();
      render(<MessageComposer channelName="general" onSend={onSend} />);

      await userEvent.type(screen.getByRole("textbox"), "hello world");
      await userEvent.click(screen.getByRole("button", { name: "sendMessage" }));

      expect(onSend).toHaveBeenCalledOnce();
      expect(onSend).toHaveBeenCalledWith("hello world");
    });

    it("clears the input after sending", async () => {
      render(<MessageComposer channelName="general" onSend={vi.fn()} />);

      await userEvent.type(screen.getByRole("textbox"), "hello");
      await userEvent.click(screen.getByRole("button", { name: "sendMessage" }));

      expect(screen.getByRole("textbox")).toHaveValue("");
    });

    it("does not call onSend when the input is empty", async () => {
      const onSend = vi.fn();
      render(<MessageComposer channelName="general" onSend={onSend} />);

      await userEvent.click(screen.getByRole("button", { name: "sendMessage" }));

      expect(onSend).not.toHaveBeenCalled();
    });

    it("does not call onSend when the input contains only whitespace", async () => {
      const onSend = vi.fn();
      render(<MessageComposer channelName="general" onSend={onSend} />);

      await userEvent.type(screen.getByRole("textbox"), "   ");
      await userEvent.click(screen.getByRole("button", { name: "sendMessage" }));

      expect(onSend).not.toHaveBeenCalled();
    });
  });

  describe("Enter key", () => {
    it("calls onSend when Enter is pressed in the input", async () => {
      const onSend = vi.fn();
      render(<MessageComposer channelName="general" onSend={onSend} />);

      await userEvent.type(screen.getByRole("textbox"), "hello{Enter}");

      expect(onSend).toHaveBeenCalledOnce();
      expect(onSend).toHaveBeenCalledWith("hello");
    });

    it("clears the input after sending via Enter", async () => {
      render(<MessageComposer channelName="general" onSend={vi.fn()} />);

      await userEvent.type(screen.getByRole("textbox"), "hello{Enter}");

      expect(screen.getByRole("textbox")).toHaveValue("");
    });

    it("does not call onSend when Enter is pressed on empty input", async () => {
      const onSend = vi.fn();
      render(<MessageComposer channelName="general" onSend={onSend} />);

      await userEvent.type(screen.getByRole("textbox"), "{Enter}");

      expect(onSend).not.toHaveBeenCalled();
    });
  });
});
