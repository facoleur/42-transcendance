import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/hooks/friends/use-add-friend");

import { useSendFriendRequest } from "@/hooks/friends/use-add-friend";
import { AddFriendDialog } from "@/components/friend/add-friend-dialog";

const mockUseSendFriendRequest = vi.mocked(useSendFriendRequest);

function makeHookReturn(
  overrides: Partial<ReturnType<typeof useSendFriendRequest>> = {},
) {
  return {
    submit: vi.fn(),
    isPending: false,
    isSuccess: false,
    error: null,
    clearError: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockUseSendFriendRequest.mockReturnValue(makeHookReturn());
});

async function openDialog() {
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
}

function renderDialog(overrides: Partial<ReturnType<typeof useSendFriendRequest>> = {}) {
  mockUseSendFriendRequest.mockReturnValue(makeHookReturn(overrides));
  render(<AddFriendDialog trigger={<button>Open</button>} />);
}

describe("AddFriendDialog", () => {
  describe("trigger", () => {
    it("renders the trigger element", () => {
      renderDialog();
      expect(screen.getByRole("button", { name: "Open" })).toBeInTheDocument();
    });

    it("does not show dialog content before trigger is clicked", () => {
      renderDialog();
      expect(screen.queryByText("inviteFriends")).not.toBeInTheDocument();
    });
  });

  describe("dialog content", () => {
    it("shows the dialog title after opening", async () => {
      renderDialog();
      await openDialog();
      expect(screen.getByText("inviteFriends")).toBeInTheDocument();
    });

    it("renders the username input", async () => {
      renderDialog();
      await openDialog();
      expect(
        screen.getByPlaceholderText("searchFriends"),
      ).toBeInTheDocument();
    });

    it("renders the Add Friend action button", async () => {
      renderDialog();
      await openDialog();
      expect(screen.getByRole("button", { name: "addFriend" })).toBeInTheDocument();
    });

    it("renders the cancel button", async () => {
      renderDialog();
      await openDialog();
      expect(screen.getByRole("button", { name: "cancel" })).toBeInTheDocument();
    });
  });

  describe("input interaction", () => {
    it("updates the input as user types", async () => {
      renderDialog();
      await openDialog();
      const input = screen.getByPlaceholderText("searchFriends");

      await userEvent.type(input, "bob");

      expect(input).toHaveValue("bob");
    });
  });

  describe("submit behaviour", () => {
    it("calls addFriend with the current input value when Add Friend is clicked", async () => {
      const submit = vi.fn();
      renderDialog({ submit });
      await openDialog();

      await userEvent.type(screen.getByPlaceholderText("searchFriends"), "charlie");
      await userEvent.click(screen.getByRole("button", { name: "addFriend" }));

      expect(submit).toHaveBeenCalledOnce();
      expect(submit).toHaveBeenCalledWith("charlie");
    });

    it("disables the Add Friend button while a request is pending", async () => {
      renderDialog({ isPending: true });
      await openDialog();

      expect(screen.getByRole("button", { name: "addFriend" })).toBeDisabled();
    });

    it("enables the Add Friend button when not pending", async () => {
      renderDialog({ isPending: false });
      await openDialog();

      expect(screen.getByRole("button", { name: "addFriend" })).toBeEnabled();
    });
  });

  describe("feedback states", () => {
    it("shows success message when isSuccess is true", async () => {
      renderDialog({ isSuccess: true });
      await openDialog();
      expect(screen.getByText("addFriendSuccess")).toBeInTheDocument();
    });

    it("does not show success message when isSuccess is false", async () => {
      renderDialog({ isSuccess: false });
      await openDialog();
      expect(screen.queryByText("addFriendSuccess")).not.toBeInTheDocument();
    });

    it("shows error message when error is set", async () => {
      renderDialog({ error: "User not found" });
      await openDialog();
      expect(screen.getByText("User not found")).toBeInTheDocument();
    });

    it("does not show error message when error is null", async () => {
      renderDialog({ error: null });
      await openDialog();
      expect(screen.queryByText("User not found")).not.toBeInTheDocument();
    });
  });
});
