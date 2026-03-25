type UserStatus = "online" | "offline";

type UserControlPanelSetup = {
  isMicrophoneMuted: boolean;
  isHeadphonesMuted: boolean;
};

type User = { id: string; username: string; email: string; avatar: string | null };

type AuthCtx = {
  user: User | null;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
};

export type { AuthCtx, User, UserControlPanelSetup, UserStatus };
