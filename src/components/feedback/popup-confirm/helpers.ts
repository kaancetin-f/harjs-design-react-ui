import type { Color, Icons } from "../../../libs/infrastructure/types";
import type { Status } from "../../../libs/core/application/contexts/Notification";

export type PopupConfirmStatus = PopupConfirmKind | number;
export type PopupConfirmKind = Status | "save" | "delete";

export type PopupConfirmConfig = {
  kind: PopupConfirmKind;
  color: Color;
  icon: Icons;
  destructive: boolean;
};

const CONFIG: Record<PopupConfirmKind, PopupConfirmConfig> = {
  success: {
    kind: "success",
    color: "green",
    icon: "CheckCircle-Fill",
    destructive: false,
  },
  save: {
    kind: "save",
    color: "green",
    icon: "Floppy-Fill",
    destructive: false,
  },
  warning: {
    kind: "warning",
    color: "orange",
    icon: "Warning-Fill",
    destructive: false,
  },
  information: {
    kind: "information",
    color: "blue",
    icon: "Information-Circle-Fill",
    destructive: false,
  },
  error: {
    kind: "error",
    color: "red",
    icon: "XCircle-Fill",
    destructive: true,
  },
  delete: {
    kind: "delete",
    color: "red",
    icon: "Trash-Fill",
    destructive: true,
  },
};

export const getPopupConfirmConfig = (
  status: PopupConfirmKind,
): PopupConfirmConfig => {
  if (status in CONFIG) return CONFIG[status];
  return {
    kind: "information",
    color: "gray",
    icon: "Info",
    destructive: false,
  };
};
