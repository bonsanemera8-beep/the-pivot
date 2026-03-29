"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePivot } from "@/lib/pivot-context";

type RouteGateProps = {
  children: React.ReactNode;
};

export function RouteGate({ children }: RouteGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isLoaded } = usePivot();

  useEffect(() => {
    if (!isLoaded || !data) {
      return;
    }
    const isOnboard = pathname.startsWith("/onboard");
    if (!data.onboardingComplete && !isOnboard) {
      router.replace("/onboard");
      return;
    }
    if (data.onboardingComplete && isOnboard) {
      router.replace("/dashboard");
      return;
    }
    if (pathname === "/") {
      router.replace(data.onboardingComplete ? "/dashboard" : "/onboard");
    }
  }, [data, isLoaded, pathname, router]);

  if (!isLoaded || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-muted-foreground">
        Loading your exit plan...
      </div>
    );
  }

  return <>{children}</>;
}
