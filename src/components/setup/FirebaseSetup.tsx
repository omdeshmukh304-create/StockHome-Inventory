import { AppLogo } from "@/components/brand/AppLogo";

type FirebaseSetupProps = {
  missingEnv: string[];
};

export function FirebaseSetup({ missingEnv }: FirebaseSetupProps) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-12">
      <section className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
        <AppLogo size="lg" showWordmark className="mb-6" />
        <p className="text-sm font-medium uppercase tracking-wide text-accent">Setup required</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Connect Firebase</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Stockroom reads its Firebase keys from environment variables. Add them locally, then
          restart the dev server.
        </p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-6 text-foreground">
          <li>Copy <code className="font-mono text-[0.9em]">.env.local.example</code> to <code className="font-mono text-[0.9em]">.env.local</code>.</li>
          <li>Create a Firebase project and enable Email/Password authentication.</li>
          <li>Create a Firestore database and paste the rules from <code className="font-mono text-[0.9em]">firestore.rules</code>.</li>
          <li>Fill in the web app config values, then run <code className="font-mono text-[0.9em]">npm run dev</code> again.</li>
        </ol>
        {missingEnv.length > 0 ? (
          <div className="mt-5 rounded-lg bg-background px-4 py-3">
            <p className="text-sm font-medium">Missing variables</p>
            <ul className="mt-2 space-y-1 font-mono text-xs text-muted">
              {missingEnv.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
