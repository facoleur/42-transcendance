import { AvatarStatus } from "@/components/avatar-status";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SelectMode } from "@/components/select-mode";
import { SelectTheme } from "@/components/select-theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import useSettings from "@/hooks/settings/use-settings";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useUpdateProfile } from "@/hooks/users/use-update-profile";
import { useUploadAvatar } from "@/hooks/users/use-upload-avatar";
import { useAuth } from "@/lib/auth-context";
import { SettingRow, SettingSection } from "@/types/settings";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

type SettingRowViewProps = {
  row: SettingRow;
  editing?: boolean;
  editValue?: string;
  onEdit?: () => void;
  onChange?: (value: string) => void;
  onCommit?: () => void;
  onCancel?: () => void;
};

function SettingRowView({
  row,
  editing,
  editValue,
  onEdit,
  onChange,
  onCommit,
  onCancel,
}: SettingRowViewProps) {
  const t = useTranslations("user");
  const displayed = row.display ?? row.value;
  const modalType = row.modal.type;

  if (editing && modalType !== "confirm") {
    return (
      <div className="flex w-full items-center justify-between py-2">
        <div className="font-medium">{row.label}</div>

        <div className="flex items-center gap-2">
          {modalType === "select" && row.modal.type === "select" ? (
            <Select value={editValue} onValueChange={(v) => onChange?.(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {row.modal.options.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              autoFocus
              type={modalType}
              value={editValue ?? ""}
              onChange={(e) => onChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onCancel?.();
              }}
            />
          )}
          <Button size="sm" onClick={() => onCommit?.()}>
            {t("save")}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onCancel?.()}>
            {t("cancel")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="flex w-full items-center justify-between text-left"
      onClick={() => onEdit?.()}
    >
      <div>
        <div className="font-medium">{row.label}</div>
        {row.description && <div>{row.description}</div>}
      </div>

      {displayed && <span>{displayed}</span>}
    </button>
  );
}

type SettingSectionViewProps = {
  section: SettingSection;
  editingId?: string | null;
  editValue?: string;
  onEdit?: (row: SettingRow) => void;
  onChange?: (value: string) => void;
  onCommit?: () => void;
  onCancel?: () => void;
};

function SettingSectionView({
  section,
  editingId,
  editValue,
  onEdit,
  onChange,
  onCommit,
  onCancel,
}: SettingSectionViewProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2>{section.title}</h2>

      <div className="divide-y">
        <SelectTheme />
        <SelectMode />
        <LanguageSwitcher />

        {section.rows.map((row) => (
          <SettingRowView
            key={row.id}
            row={row}
            editing={editingId === row.id}
            editValue={editingId === row.id ? editValue : undefined}
            onEdit={() => onEdit?.(row)}
            onChange={onChange}
            onCommit={onCommit}
            onCancel={onCancel}
          />
        ))}
      </div>
    </section>
  );
}

type ProfileSectionProps = {
  bio: string;
  onBioChange: (value: string) => void;
  onAvatarUpload: (file: File) => void;
};

function ProfileSection({
  bio,
  onBioChange,
  onAvatarUpload,
}: ProfileSectionProps) {
  const t = useTranslations("user");
  const { user } = useRequireAuth();
  const [localAvatar, setLocalAvatar] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setLocalAvatar(reader.result as string);
    reader.readAsDataURL(file);
    onAvatarUpload(file);
    e.target.value = "";
  };

  if (!user) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <span className="font-medium">{t("profile")}</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="hover:border-base-400 w-fit cursor-pointer border border-dashed border-transparent p-0.5"
        >
          <AvatarStatus
            username={user.username}
            status="online"
            avatar={localAvatar ?? user.avatar ?? undefined}
            size="xl"
            showUsername={false}
          />
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">{t("bio")}</label>
        <Textarea
          value={bio}
          onChange={(e) => onBioChange(e.target.value)}
          placeholder={t("bioPlaceholder")}
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">{t("username")}</label>
          <Input value={user.username} disabled />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">{t("email")}</label>
          <Input value={user.email} disabled />
        </div>
      </div>
    </section>
  );
}

function UserSettings() {
  const { user } = useRequireAuth();
  const { mutate: uploadAvatar } = useUploadAvatar();
  const { mutate: updateProfile } = useUpdateProfile();
  const { data: settings } = useSettings();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [bio, setBio] = useState(user?.bio ?? "");

  const t = useTranslations("user");
  const { logout } = useAuth();

  const bioChanged = bio !== (user?.bio ?? "");

  function handleEdit(row: SettingRow) {
    setEditingId(row.id);
    setEditValue(row.value);
  }

  function handleCommit() {
    // call API here
    setEditingId(null);
  }

  function handleCancel() {
    setEditingId(null);
  }

  return (
    <>
      <ProfileSection
        bio={bio}
        onBioChange={setBio}
        onAvatarUpload={uploadAvatar}
      />

      {settings && (
        <SettingSectionView
          section={settings}
          editingId={editingId}
          editValue={editValue}
          onEdit={handleEdit}
          onChange={setEditValue}
          onCommit={handleCommit}
          onCancel={handleCancel}
        />
      )}

      <div className="flex items-center justify-between">
        <Button variant="destructive" className="w-fit" onClick={logout}>
          {t("logout")}
        </Button>
        {bioChanged && (
          <Button onClick={() => updateProfile({ bio })}>{t("save")}</Button>
        )}
      </div>
    </>
  );
}

export { SettingRowView, SettingSectionView, UserSettings };
