import { UserStatus } from "@/types/user";

const getStatusBadgeStyle = (status: UserStatus) => {
  switch (status) {
    case "online":
      return "bg-green-600 border-green-600";
    case "offline":
      return "bg-transparent border-gray-400 border-2";
    default:
      return "bg-transparent border-gray-300 border-2";
  }
};

export { getStatusBadgeStyle };
