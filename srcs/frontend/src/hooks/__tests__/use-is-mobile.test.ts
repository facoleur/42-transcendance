import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useIsMobile } from "@/hooks/use-is-mobile";

type ChangeListener = (e: Partial<MediaQueryListEvent>) => void;

function createMatchMediaMock(initialMatches: boolean) {
  const listeners: ChangeListener[] = [];

  const mql = {
    matches: initialMatches,
    addEventListener: vi.fn((_event: string, handler: ChangeListener) => {
      listeners.push(handler);
    }),
    removeEventListener: vi.fn((_event: string, handler: ChangeListener) => {
      const idx = listeners.indexOf(handler);
      if (idx !== -1) listeners.splice(idx, 1);
    }),
    // Test helper: fire a change event to all registered listeners
    _fire(newMatches: boolean) {
      listeners.forEach((l) => l({ matches: newMatches }));
    },
  };

  return mql;
}

describe("useIsMobile", () => {
  let mql: ReturnType<typeof createMatchMediaMock>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns false when the viewport is wider than 767px", () => {
    mql = createMatchMediaMock(false);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(false);
  });

  it("returns true when the viewport is 767px or narrower", () => {
    mql = createMatchMediaMock(true);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(true);
  });

  it("queries the correct media rule", () => {
    const matchMediaSpy = vi.fn(() => createMatchMediaMock(false));
    vi.stubGlobal("matchMedia", matchMediaSpy);

    renderHook(() => useIsMobile());

    expect(matchMediaSpy).toHaveBeenCalledWith("(max-width: 767px)");
  });

  it("updates to true when viewport shrinks below breakpoint", () => {
    mql = createMatchMediaMock(false);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => {
      mql._fire(true);
    });

    expect(result.current).toBe(true);
  });

  it("updates to false when viewport grows above breakpoint", () => {
    mql = createMatchMediaMock(true);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);

    act(() => {
      mql._fire(false);
    });

    expect(result.current).toBe(false);
  });

  it("registers the change listener on mount", () => {
    mql = createMatchMediaMock(false);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    renderHook(() => useIsMobile());

    expect(mql.addEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("removes the change listener on unmount", () => {
    mql = createMatchMediaMock(false);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    const { unmount } = renderHook(() => useIsMobile());
    unmount();

    expect(mql.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("removes the same handler instance that was registered", () => {
    mql = createMatchMediaMock(false);
    vi.stubGlobal("matchMedia", vi.fn(() => mql));

    const { unmount } = renderHook(() => useIsMobile());

    const registered = (mql.addEventListener as ReturnType<typeof vi.fn>).mock.calls[0][1];
    unmount();
    const removed = (mql.removeEventListener as ReturnType<typeof vi.fn>).mock.calls[0][1];

    expect(registered).toBe(removed);
  });
});
