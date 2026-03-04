type UserStatus = "online" | "offline";

type UserControlPanelSetup = {
  isMicrophoneMuted: boolean;
  isHeadphonesMuted: boolean;
};

type User = { id: string; username: string; email: string };

type AuthCtx = {
  user: User | null;
  isLoading: boolean;
  login: () => void;
  logout: () => Promise<void>;
};

export type { AuthCtx, User, UserControlPanelSetup, UserStatus };
