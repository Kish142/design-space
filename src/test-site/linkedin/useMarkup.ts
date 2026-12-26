import { useTestSite } from "../shared/store";

/**
 * Adds the class names and data attributes a reader may rely on.
 * With "Class names: Removed" only roles, labels and text are left.
 */
export function useMarkup() {
  const classic = useTestSite((state) => state.settings.markup === "classic");
  return {
    cx: (style: string, hook: string) => (classic ? `${style} ${hook}`.trim() : style),
    data: (attributes: Record<string, string>) => (classic ? attributes : {}),
  };
}
