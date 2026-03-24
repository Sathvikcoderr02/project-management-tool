import { initialsFromName } from "../../lib/avatars";

interface AvatarProps {
  label: string;
  size?: "sm" | "md";
  className?: string;
  style?: React.CSSProperties;
}

export function Avatar({ label, size = "md", className = "", style }: AvatarProps) {
  const text = initialsFromName(label);
  const sz = size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-stone-200 font-semibold text-stone-800 ring-2 ring-white ${sz} ${className}`}
      style={style}
      title={label}
    >
      {text}
    </span>
  );
}
