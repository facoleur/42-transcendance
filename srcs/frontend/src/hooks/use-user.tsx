import { useAuth } from "@/lib/auth-context";

const useUser = () => {
  const { user, isLoading } = useAuth();
  if (!isLoading && !user)
    throw new Error(
      "useUser must be used inside AuthProvider and user must be authenticated",
    );

  return { user };
};

export { useUser };
