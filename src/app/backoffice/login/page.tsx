import { Suspense } from "react";
import { BackofficeLoginForm } from "@/components/admin/backoffice-login-form";

export default function BackofficeLoginRoute() {
  return (
    <Suspense fallback={null}>
      <BackofficeLoginForm />
    </Suspense>
  );
}
