export type SettingModal =
  | { type: "text" | "email" | "password"; title: string }
  | {
      type: "select";
      title: string;
      options: { label: string; value: string }[];
    }
  | { type: "confirm"; title: string; danger?: boolean };

export type SettingRow = {
  id: string;
  label: string;
  description?: string;
  value: string;
  display?: string;
  modal: SettingModal;
};

export type SettingSection = {
  id: string;
  title: string;
  rows: SettingRow[];
};
