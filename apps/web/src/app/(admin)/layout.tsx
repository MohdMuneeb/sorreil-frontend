import { Suspense, type ReactNode } from "react";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import PortalLayout from "@/layouts/AdminLayout";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute role="admin">
      <PortalLayout>
        <Suspense fallback={null}>{children}</Suspense>
      </PortalLayout>
    </ProtectedRoute>
  );
}
