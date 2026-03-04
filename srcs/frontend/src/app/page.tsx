"use client";

import { useAuth } from "@/lib/auth-context";
import { redirect } from "next/navigation";

export default function Page() {
  const { user, isLoading } = useAuth();

  // if (isLoading) {
  //   return <div className="text-gray-500">Loading...</div>;
  // }

  // if (!user) {
  //   return <div className="text-red-500">no user</div>;
  // }

  // return <div className="text-red-500">{JSON.stringify(user)}</div>;

  // no @ because redirect is serverside: @ would be encoded to %40
  redirect(`/channels/me`);
}
