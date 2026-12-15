type AlertTone = "error" | "success";

type AlertProps = {
  children: string;
  tone?: AlertTone;
  onDismiss?: () => void;
};

const TONES: Record<AlertTone, string> = {
  error: "border-danger/30 bg-red-50 text-danger",
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
};

export function Alert({ children, tone = "error", onDismiss }: AlertProps) {
  return (
    <div
      role="status"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${TONES[tone]}`}
    >
      <p>{children}</p>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 font-medium underline-offset-2 hover:underline"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
