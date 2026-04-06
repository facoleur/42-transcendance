"use client";

import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader,
} from "@tabler/icons-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      // icons={{
      //   success: <IconCircleCheck className="size-4" />,
      //   info: <IconInfoCircle className="size-4" />,
      //   warning: <IconAlertTriangle className="size-4" />,
      //   error: <IconAlertOctagon className="size-4" />,
      //   loading: <IconLoader className="size-4 animate-spin" />,
      // }}
      style={
        {
          "--normal-bg": "var(--base-0)",
          "--normal-text": "var(--base-700)",
          "--normal-border": "var(--base-200)",
          "--border-radius": "0",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast bg-base-0! backdrop-blur-xl  border! border-base-300! shadow-sm!",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
