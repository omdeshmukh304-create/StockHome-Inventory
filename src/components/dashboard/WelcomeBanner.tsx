import { AppLogo } from "@/components/brand/AppLogo";

type WelcomeBannerProps = {
  email?: string | null;
  itemCount: number;
};

export function WelcomeBanner({ email, itemCount }: WelcomeBannerProps) {
  return (
    <section className="rounded-2xl border border-line bg-card px-5 py-5 shadow-sm sm:px-6">
      <div className="flex flex-wrap items-start gap-4">
        <AppLogo size="lg" className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-accent">Welcome back</p>
          <h2 className="mt-1 truncate text-2xl font-semibold tracking-tight">
            {email ? email : "Your inventory workspace"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Manage stock for your account. You currently have{" "}
            <span className="font-medium text-foreground">{itemCount}</span>{" "}
            {itemCount === 1 ? "item" : "items"} in inventory.
          </p>
        </div>
      </div>
    </section>
  );
}
