"use client";

import { RouteGate } from "@/components/route-gate";
import { PivotProvider } from "@/lib/pivot-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PivotProvider>
      <RouteGate>{children}</RouteGate>
    </PivotProvider>
  );
}
