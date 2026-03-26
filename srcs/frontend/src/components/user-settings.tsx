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
import { UploadImage } from "@/components/ui/upload-image";
import useSettings from "@/hooks/settings/use-settings";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useUpdateProfile } from "@/hooks/users/use-update-profile";
import { useUploadAvatar } from "@/hooks/users/use-upload-avatar";
import { useAuth } from "@/lib/auth-context";
import { SettingRow, SettingSection } from "@/types/settings";
import { useState } from "react";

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
  const displayed = row.display ?? row.value;
  const modalType = row.modal.type;

  if (editing && modalType !== "confirm") {
    return (
      <div className="flex w-full items-center justify-between py-2">
        <div className="font-medium">{row.label}</div>

        <div>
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
              onBlur={() => onCommit?.()}
              onKeyDown={(e) => {
                if (e.key === "Enter") onCommit?.();
                if (e.key === "Escape") onCancel?.();
              }}
            />
          )}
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

function ProfileSection() {
  const { user } = useRequireAuth();
  const { mutate: uploadAvatar } = useUploadAvatar();
  const { mutate: updateProfile } = useUpdateProfile();

  const [bio, setBio] = useState(user?.bio ?? "");

  function handleBioCommit() {
    if (bio !== (user?.bio ?? "")) {
      updateProfile({ bio });
    }
  }

  if (!user) return null;

  return (
    <section className="flex flex-col gap-4">
      <h2>Profile</h2>

      <div className="flex items-center gap-4">
        <UploadImage src={user.avatar} shape="circle" onUpload={uploadAvatar} />
        <span className="text-muted-foreground text-sm">
          Click to change avatar
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Bio</label>
        <Textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          onBlur={handleBioCommit}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleBioCommit();
            }
          }}
          placeholder="Tell us about yourself"
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Username</label>
          <Input value={user?.username ?? ""} disabled />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Email</label>
          <Input value={user?.email ?? ""} disabled />
        </div>
      </div>
    </section>
  );
}

function UserSettings() {
  const { data: settings } = useSettings();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const { logout } = useAuth();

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
      <ProfileSection />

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
      <Button onClick={logout}>Logout</Button>
    </>
  );
}

export { SettingRowView, SettingSectionView, UserSettings };
