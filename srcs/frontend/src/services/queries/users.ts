import { api } from "@/services/api-client";
import { User } from "@/types/user";

export const userQueries = {
  me: () => api.get<User>(`/users/me`),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/users/me/avatar`, {
      method: "PUT",
      credentials: "include",
      body: form,
    }).then((r) => {
      if (!r.ok) throw r;
      return r.json() as Promise<{ avatar: string }>;
    });
  },

  updateProfile: (data: { bio?: string }) => api.patch<User>(`/users/me`, data),
};
