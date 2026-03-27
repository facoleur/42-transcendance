type UserStatus = "online" | "offline";

type UserControlPanelSetup = {
  isMicrophoneMuted: boolean;
  isHeadphonesMuted: boolean;
  volume: number;
};

type User = {
  id: string;
  username: string;
  email: string;
  avatar: string | null;
  bio: string | null;
};

type AuthCtx = {
  user: User | null;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
  refetchUser: () => Promise<void>;
};

export type { AuthCtx, User, UserControlPanelSetup, UserStatus };
