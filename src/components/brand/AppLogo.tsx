import Image from "next/image";

type AppLogoProps = {
  size?: "sm" | "md" | "lg" | "xl";
  showWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
  priority?: boolean;
};

const SIZE_MAP = {
  sm: { box: "h-11 w-11", px: 44 },
  md: { box: "h-14 w-14", px: 56 },
  lg: { box: "h-16 w-16", px: 64 },
  xl: { box: "h-20 w-20", px: 80 },
} as const;

export function AppLogo({
  size = "md",
  showWordmark = false,
  wordmarkClassName = "",
  className = "",
  priority = false,
}: AppLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <div className={`flex min-w-0 items-center gap-3.5 ${className}`.trim()}>
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-line ${dims.box}`}
      >
        <Image
          src="/logo.png"
          alt="Stockroom"
          width={dims.px}
          height={dims.px}
          className="h-[115%] w-[115%] max-w-none object-contain object-center"
          priority={priority}
        />
      </span>
      {showWordmark ? (
        <div className={`min-w-0 ${wordmarkClassName}`.trim()}>
          <p className="truncate text-base font-semibold tracking-tight">Stockroom</p>
          <p className="truncate text-xs opacity-80">Inventory workspace</p>
        </div>
      ) : null}
    </div>
  );
}
