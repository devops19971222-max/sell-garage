import { requireBackofficeAuth } from "@/lib/admin-auth";

export default async function BackofficeMasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireBackofficeAuth();

  return children;
}
