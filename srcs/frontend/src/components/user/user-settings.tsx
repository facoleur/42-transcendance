"use client";

import { AvatarStatus } from "@/components/ui/avatar-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LanguageSwitcher } from "@/components/user/language-switcher";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useUpdateProfile } from "@/hooks/users/use-update-profile";
import { useUploadAvatar } from "@/hooks/users/use-upload-avatar";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRef, useState } from "react";

function ProfileSection({
  bio,
  avatar,
  onBioChange,
  setAvatarFile,
}: {
  bio: string;
  avatar: string | null;
  onBioChange: (value: string) => void;
  setAvatarFile: (file: File) => void;
}) {
  const t = useTranslations("user");
  const { user } = useRequireAuth();
  const [localAvatar, setLocalAvatar] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setLocalAvatar(reader.result as string);
    reader.readAsDataURL(file);
    setAvatarFile(file);
    e.target.value = "";
  };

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
            avatar={localAvatar ?? avatar ?? undefined}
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

export function UserSettings() {
  const { user } = useRequireAuth();
  const { mutate: uploadAvatar } = useUploadAvatar();
  const { mutate: updateProfile } = useUpdateProfile();
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const { logout } = useAuth();
  const t = useTranslations("user");

  const handleSave = () => {
    updateProfile({ bio });
    if (avatarFile) {
      uploadAvatar(avatarFile);
    }
  };

  return (
    <>
      <ProfileSection
        bio={bio}
        onBioChange={setBio}
        setAvatarFile={setAvatarFile}
        avatar={user?.avatar ?? null}
      />

      <div className="flex flex-col gap-1">
        <span className="font-medium">{t("language")}</span>
        <LanguageSwitcher />
      </div>

      <div className="mt-2 flex gap-1">
        <Button variant="ghost" size="xs" asChild>
          <Link target="_blank" href="/legal/privacy-policy">
            {t("privacyPolicy")}
          </Link>
        </Button>
        <Button variant="ghost" size="xs" asChild>
          <Link target="_blank" href="/legal/terms-of-service">
            {t("termsOfService")}
          </Link>
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <Button variant="destructive" className="w-fit" onClick={logout}>
          {t("logout")}
        </Button>
        <Button onClick={handleSave}>{t("save")}</Button>
      </div>
    </>
  );
}
