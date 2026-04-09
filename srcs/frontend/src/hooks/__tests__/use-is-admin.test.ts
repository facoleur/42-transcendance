import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { useIsAdmin } from "@/hooks/use-is-admin";

vi.mock("@/hooks/servers/use-server-user-role");

import useServerUserRole from "@/hooks/servers/use-server-user-role";

const mockUseServerUserRole = vi.mocked(useServerUserRole);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useIsAdmin", () => {
  it("returns true when the user's role is 'admin'", () => {
    mockUseServerUserRole.mockReturnValue("admin");
    const { result } = renderHook(() => useIsAdmin("server-1"));
    expect(result.current).toBe(true);
  });

  it("returns false when the user's role is 'member'", () => {
    mockUseServerUserRole.mockReturnValue("member" as never);
    const { result } = renderHook(() => useIsAdmin("server-1"));
    expect(result.current).toBe(false);
  });

  it("returns false when the role is null (not in server)", () => {
    mockUseServerUserRole.mockReturnValue(null);
    const { result } = renderHook(() => useIsAdmin("server-1"));
    expect(result.current).toBe(false);
  });

  it("passes the serverId to useServerUserRole", () => {
    mockUseServerUserRole.mockReturnValue(null);
    renderHook(() => useIsAdmin("server-xyz"));
    expect(mockUseServerUserRole).toHaveBeenCalledWith("server-xyz");
  });

  it("reacts to role changes", () => {
    mockUseServerUserRole.mockReturnValue(null);
    const { result, rerender } = renderHook(() => useIsAdmin("server-1"));
    expect(result.current).toBe(false);

    mockUseServerUserRole.mockReturnValue("admin");
    rerender();

    expect(result.current).toBe(true);
  });
});
