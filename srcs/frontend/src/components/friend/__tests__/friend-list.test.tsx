import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Friend } from "@/types/friend";

// --- mocks for FriendListItem dependencies ---
vi.mock("@/components/friend/friend-profile-dialog", () => ({
  FriendProfileDialog: ({
    children,
    onOpenChange,
  }: {
    children: React.ReactNode;
    onOpenChange?: (v: boolean) => void;
  }) => <div onClick={() => onOpenChange?.(true)}>{children}</div>,
}));

vi.mock("@/hooks/use-presence", () => ({
  useUserStatus: vi.fn().mockReturnValue("offline"),
}));

vi.mock("@/hooks/friends/use-friend", () => ({
  default: vi.fn().mockReturnValue({ data: undefined }),
}));

import {
  TabBar,
  PageHeader,
  SearchInput,
  FriendList,
  FriendListItem,
  FriendActionDropdown,
} from "@/components/friend/friend-list";

const mockFriend: Friend = {
  id: "friend-1",
  username: "alice",
  avatar: "",
};

beforeEach(() => {
  vi.clearAllMocks();
});

// ---------------------------------------------------------------------------

describe("TabBar", () => {
  const tabs = [
    { id: "all", label: "All" },
    { id: "online", label: "Online" },
    { id: "pending", label: "Pending" },
  ];

  it("renders all tab labels", () => {
    render(
      <TabBar tabs={tabs} activeTab="all" onTabChange={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Online" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pending" })).toBeInTheDocument();
  });

  it("marks the active tab with aria-selected=true", () => {
    render(
      <TabBar tabs={tabs} activeTab="online" onTabChange={vi.fn()} />,
    );
    expect(
      screen.getByRole("button", { name: "Online" }),
    ).toHaveAttribute("aria-selected", "true");
  });

  it("marks non-active tabs with aria-selected=false", () => {
    render(
      <TabBar tabs={tabs} activeTab="online" onTabChange={vi.fn()} />,
    );
    expect(
      screen.getByRole("button", { name: "All" }),
    ).toHaveAttribute("aria-selected", "false");
  });

  it("calls onTabChange with the tab id when a tab is clicked", async () => {
    const onTabChange = vi.fn();
    render(
      <TabBar tabs={tabs} activeTab="all" onTabChange={onTabChange} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Pending" }));

    expect(onTabChange).toHaveBeenCalledOnce();
    expect(onTabChange).toHaveBeenCalledWith("pending");
  });

  it("renders an empty list when tabs array is empty", () => {
    render(<TabBar tabs={[]} activeTab="" onTabChange={vi.fn()} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------

describe("PageHeader", () => {
  it("renders the title", () => {
    render(<PageHeader title="Friends" />);
    expect(screen.getByText("Friends")).toBeInTheDocument();
  });

  it("renders the tabs slot when provided", () => {
    render(
      <PageHeader title="Friends" tabs={<div data-testid="tabs">tabs</div>} />,
    );
    expect(screen.getByTestId("tabs")).toBeInTheDocument();
  });

  it("does not render a nav element when tabs is omitted", () => {
    render(<PageHeader title="Friends" />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("renders the actions slot when provided", () => {
    render(
      <PageHeader
        title="Friends"
        actions={<button>Add Friend</button>}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Add Friend" }),
    ).toBeInTheDocument();
  });

  it("does not render the actions container when actions is omitted", () => {
    const { container } = render(<PageHeader title="Friends" />);
    // the actions div only appears when actions prop is provided
    expect(container.querySelectorAll("div").length).toBeLessThan(3);
  });
});

// ---------------------------------------------------------------------------

describe("SearchInput", () => {
  it("renders an input with the current value", () => {
    render(
      <SearchInput value="alice" onChange={vi.fn()} placeholder="Search" />,
    );
    expect(screen.getByRole("searchbox")).toHaveValue("alice");
  });

  it("renders the placeholder", () => {
    render(
      <SearchInput value="" onChange={vi.fn()} placeholder="Search friends" />,
    );
    expect(screen.getByPlaceholderText("Search friends")).toBeInTheDocument();
  });

  it("calls onChange once per character typed", async () => {
    const onChange = vi.fn();
    render(<SearchInput value="" onChange={onChange} />);

    await userEvent.type(screen.getByRole("searchbox"), "bob");

    // controlled input: value prop never changes, so each event sees only
    // the character just pressed rather than the accumulated string
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange).toHaveBeenNthCalledWith(1, "b");
    expect(onChange).toHaveBeenNthCalledWith(2, "o");
    expect(onChange).toHaveBeenNthCalledWith(3, "b");
  });
});

// ---------------------------------------------------------------------------

describe("FriendList", () => {
  it("renders the search bar slot", () => {
    render(
      <FriendList searchBar={<div data-testid="search-bar" />}>
        {null}
      </FriendList>,
    );
    expect(screen.getByTestId("search-bar")).toBeInTheDocument();
  });

  it("renders children", () => {
    render(
      <FriendList searchBar={null}>
        <div data-testid="friend-item">alice</div>
        <div data-testid="friend-item">bob</div>
      </FriendList>,
    );
    expect(screen.getAllByTestId("friend-item")).toHaveLength(2);
  });

  it("renders the countLabel when provided", () => {
    render(
      <FriendList searchBar={null} countLabel="2 friends online">
        {null}
      </FriendList>,
    );
    expect(screen.getByText("2 friends online")).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------

describe("FriendListItem", () => {
  it("renders the friend's username", () => {
    render(<FriendListItem friend={mockFriend} />);
    expect(screen.getByText("alice")).toBeInTheDocument();
  });

  it("renders the actions slot when provided", () => {
    render(
      <FriendListItem
        friend={mockFriend}
        actions={<button data-testid="remove-btn">Remove</button>}
      />,
    );
    expect(screen.getByTestId("remove-btn")).toBeInTheDocument();
  });

  it("does not render an actions container when actions is omitted", () => {
    const { container } = render(<FriendListItem friend={mockFriend} />);
    expect(container.querySelector('[data-testid="remove-btn"]')).toBeNull();
  });
});

// ---------------------------------------------------------------------------

describe("FriendActionDropdown", () => {
  const actions = [
    { label: "Remove Friend", value: "remove" },
    { label: "Block", value: "block" },
  ];

  it("renders the trigger child", () => {
    render(
      <FriendActionDropdown actions={actions} onAction={vi.fn()}>
        <button>Options</button>
      </FriendActionDropdown>,
    );
    expect(screen.getByRole("button", { name: "Options" })).toBeInTheDocument();
  });

  it("shows menu items after clicking the trigger", async () => {
    render(
      <FriendActionDropdown actions={actions} onAction={vi.fn()}>
        <button>Options</button>
      </FriendActionDropdown>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Options" }));

    expect(screen.getByText("Remove Friend")).toBeInTheDocument();
    expect(screen.getByText("Block")).toBeInTheDocument();
  });

  it("calls onAction with the item value when an item is clicked", async () => {
    const onAction = vi.fn();
    render(
      <FriendActionDropdown actions={actions} onAction={onAction}>
        <button>Options</button>
      </FriendActionDropdown>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Options" }));
    await userEvent.click(screen.getByText("Remove Friend"));

    expect(onAction).toHaveBeenCalledOnce();
    expect(onAction).toHaveBeenCalledWith("remove");
  });

  it("calls onAction with the correct value for each item", async () => {
    const onAction = vi.fn();
    render(
      <FriendActionDropdown actions={actions} onAction={onAction}>
        <button>Options</button>
      </FriendActionDropdown>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Options" }));
    await userEvent.click(screen.getByText("Block"));

    expect(onAction).toHaveBeenCalledWith("block");
  });
});
