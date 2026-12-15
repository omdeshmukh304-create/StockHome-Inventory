"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetup } from "@/components/setup/FirebaseSetup";
import { FullPageSpinner } from "@/components/ui/Spinner";
import { useIsClient } from "@/hooks/useIsClient";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, configured, missingEnv, initError } = useAuth();
  const router = useRouter();
  const isClient = useIsClient();

  useEffect(() => {
    if (!isClient || loading || !configured || initError || !user) {
      return;
    }

    router.replace("/dashboard");
  }, [configured, initError, isClient, loading, router, user]);

  if (!isClient || loading) {
    return <FullPageSpinner label="Checking your session" />;
  }

  if (!configured) {
    return <FirebaseSetup missingEnv={missingEnv} />;
  }

  if (user) {
    return <FullPageSpinner label="Checking your session" />;
  }

  return children;
}
