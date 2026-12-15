"use client";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  email?: string | null;
  onLogout: () => void;
  loggingOut?: boolean;
};

const NAV_ITEMS = [
  { id: "inventory", label: "Inventory", description: "Items and stock levels" },
  { id: "overview", label: "Overview", description: "Summary metrics" },
  { id: "graph", label: "Graph", description: "Live stock trend per item" },
] as const;

export function Sidebar({ open, onClose, email, onLogout, loggingOut }: SidebarProps) {
  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        className={`fixed inset-0 z-40 bg-foreground/30 transition lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-card transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white">
            S
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight">Stockroom</p>
            <p className="text-xs text-muted">Inventory workspace</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard">
          {NAV_ITEMS.map((item) => {
            const href = `#${item.id}`;
            return (
              <a
                key={item.id}
                href={href}
                onClick={onClose}
                className="block rounded-xl px-3 py-3 text-foreground transition hover:bg-background"
              >
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-0.5 text-xs text-muted">{item.description}</p>
              </a>
            );
          })}
        </nav>

        <div className="border-t border-line p-4">
          <p className="truncate text-xs text-muted">{email}</p>
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="mt-3 flex h-10 w-full items-center justify-center rounded-lg border border-line bg-card text-sm font-medium transition hover:bg-background disabled:opacity-60"
          >
            {loggingOut ? "Signing out…" : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}
