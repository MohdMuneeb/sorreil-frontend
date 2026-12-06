import { Suspense, type ReactNode } from "react";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import PortalLayout from "@/layouts/CustomerLayout";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute role="customer">
      <PortalLayout>
        <Suspense fallback={null}>{children}</Suspense>
      </PortalLayout>
    </ProtectedRoute>
  );
}
