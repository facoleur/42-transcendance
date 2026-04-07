import { IconAlertTriangle, IconInfoCircle } from "@tabler/icons-react";

export const DialogInfo = ({
  content,
  type,
}: {
  content: string | null;
  type: "error" | "info";
}) => {
  const typeMap = {
    error: {
      icon: <IconAlertTriangle size={16} />,
      cn: "text-red-600 bg-red-100",
    },
    info: {
      icon: <IconInfoCircle size={16} />,
      cn: "text-blue-600 bg-blue-100",
    },
  };

  if (content) {
    return (
      <div className={`flex flex-row gap-2 p-2 text-sm ${typeMap[type].cn}`}>
        {typeMap[type].icon}
        <span>{content}</span>
      </div>
    );
  }

  return null;
};
