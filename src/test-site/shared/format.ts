export function timeAgo(timestamp: number): string {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  const [count, unit] =
    minutes < 60
      ? [Math.max(1, minutes), "minute"]
      : minutes < 1440
        ? [Math.floor(minutes / 60), "hour"]
        : [Math.floor(minutes / 1440), "day"];
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

export const formatSize = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
