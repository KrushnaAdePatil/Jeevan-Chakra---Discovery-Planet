import { statusHue, statusLabel } from "@/lib/types";
import clsx from "clsx";

export default function StatusBadge({
  code,
  size = "sm",
  glow = false,
}: {
  code: string | null | undefined;
  size?: "sm" | "md";
  glow?: boolean;
}) {
  const hue = statusHue(code);
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border font-medium tracking-wide backdrop-blur-md",
        size === "sm" ? "px-2.5 py-1 text-[10px] uppercase" : "px-3.5 py-1.5 text-[11px] uppercase",
      )}
      style={{
        borderColor: `${hue}55`,
        color: hue,
        backgroundColor: `${hue}14`,
        boxShadow: glow ? `0 0 24px ${hue}33` : undefined,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: hue }} />
      {code} · {statusLabel(code)}
    </span>
  );
}
