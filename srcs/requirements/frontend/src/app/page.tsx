import { redirect } from "next/navigation";

export default async function Page() {
  // no @ because redirect is serverside: @ would be encoded to %40
  redirect(`/channels/me`);
}
