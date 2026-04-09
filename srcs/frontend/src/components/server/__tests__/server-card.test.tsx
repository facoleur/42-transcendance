import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { ServerCard } from "@/components/server/server-card";
import type { ServerWithCount } from "@/types/server";

const mockServer: ServerWithCount = {
  id: "server-1",
  name: "Test Server",
  description: "A cool community",
  logo: undefined,
  onlineCount: 5,
  membersCount: 42,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ServerCard", () => {
  describe("content rendering", () => {
    it("renders the server name", () => {
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={vi.fn()} />,
      );
      expect(screen.getByText("Test Server")).toBeInTheDocument();
    });

    it("renders the server description", () => {
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={vi.fn()} />,
      );
      expect(screen.getByText("A cool community")).toBeInTheDocument();
    });

    it("renders the member count label", () => {
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={vi.fn()} />,
      );
      // useTranslations mock returns the key itself
      expect(screen.getByText("membersCount")).toBeInTheDocument();
    });

    it("shows initials in avatar fallback when server has no logo", () => {
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={vi.fn()} />,
      );
      // "Test Server" → "TS"
      expect(screen.getByText("TS")).toBeInTheDocument();
    });
  });

  describe("join button", () => {
    it("shows the join label when not joined", () => {
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={vi.fn()} />,
      );
      expect(screen.getByRole("button", { name: "joinServer" })).toBeInTheDocument();
    });

    it("shows the already-joined label when joined", () => {
      render(
        <ServerCard server={mockServer} isJoined={true} joinServer={vi.fn()} />,
      );
      expect(
        screen.getByRole("button", { name: "alreadyJoined" }),
      ).toBeInTheDocument();
    });

    it("disables the button when already joined", () => {
      render(
        <ServerCard server={mockServer} isJoined={true} joinServer={vi.fn()} />,
      );
      expect(screen.getByRole("button", { name: "alreadyJoined" })).toBeDisabled();
    });

    it("enables the button when not joined", () => {
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={vi.fn()} />,
      );
      expect(screen.getByRole("button", { name: "joinServer" })).toBeEnabled();
    });

    it("calls joinServer with the server id when clicked", async () => {
      const joinServer = vi.fn();
      render(
        <ServerCard server={mockServer} isJoined={false} joinServer={joinServer} />,
      );

      await userEvent.click(screen.getByRole("button", { name: "joinServer" }));

      expect(joinServer).toHaveBeenCalledOnce();
      expect(joinServer).toHaveBeenCalledWith("server-1");
    });

    it("does not call joinServer when button is disabled", async () => {
      const joinServer = vi.fn();
      render(
        <ServerCard server={mockServer} isJoined={true} joinServer={joinServer} />,
      );

      await userEvent.click(screen.getByRole("button", { name: "alreadyJoined" }));

      expect(joinServer).not.toHaveBeenCalled();
    });
  });
});
