type WelcomeBannerProps = {
  email?: string | null;
  itemCount: number;
};

export function WelcomeBanner({ email, itemCount }: WelcomeBannerProps) {
  return (
    <section className="rounded-2xl border border-line bg-card px-5 py-5 shadow-sm sm:px-6">
      <p className="text-sm font-medium text-accent">Welcome back</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight">
        {email ? email : "Your inventory workspace"}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Manage stock for your account. You currently have{" "}
        <span className="font-medium text-foreground">{itemCount}</span>{" "}
        {itemCount === 1 ? "item" : "items"} in inventory.
      </p>
    </section>
  );
}
