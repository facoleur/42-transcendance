type UserStatus = "online" | "offline";

type UserControlPanelSetup = {
  isMicrophoneMuted: boolean;
  isHeadphonesMuted: boolean;
  isInVoiceChannel: boolean;
};

export type { UserControlPanelSetup, UserStatus };
