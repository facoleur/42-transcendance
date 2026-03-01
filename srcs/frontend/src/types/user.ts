type UserStatus = "online" | "offline";

type UserControlPanelSetup = {
  isMicrophoneMuted: boolean;
  isHeadphonesMuted: boolean;
};

export type { UserControlPanelSetup, UserStatus };
