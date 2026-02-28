import { signIn } from "@/services/auth";

export default function SignIn() {
  return (
    <form action={signIn}>
      <button type="submit">Signin with Keycloak</button>
    </form>
  );
}
