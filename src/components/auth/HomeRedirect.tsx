"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetup } from "@/components/setup/FirebaseSetup";
import { Alert } from "@/components/ui/Alert";
import { FullPageSpinner } from "@/components/ui/Spinner";
import { useIsClient } from "@/hooks/useIsClient";

export function HomeRedirect() {
  const { user, loading, configured, missingEnv, initError } = useAuth();
  const router = useRouter();
  const isClient = useIsClient();

  useEffect(() => {
    if (!isClient || loading || !configured || initError) {
      return;
    }

    router.replace(user ? "/dashboard" : "/login");
  }, [configured, initError, isClient, loading, router, user]);

  if (!isClient) {
    return <FullPageSpinner label="Opening Stockroom" />;
  }

  if (!configured) {
    return <FirebaseSetup missingEnv={missingEnv} />;
  }

  if (initError) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12">
        <Alert>{initError}</Alert>
      </main>
    );
  }

  return <FullPageSpinner label="Opening Stockroom" />;
}
