import type { ComponentType } from "react";

export type DesignVariant = { id: string; title: string; component: ComponentType };

export type DesignPage = {
  id: string;
  title: string;
  component?: ComponentType;
  variants?: DesignVariant[];
  defaultVariant?: string;
  width?: number;
  height?: number;
};

export type DesignModule = {
  id: string;
  title: string;
  pages: DesignPage[];
};

export const desktopFrame = { width: 1512, height: 982 } as const;
