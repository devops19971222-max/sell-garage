import { requireBackofficeAuth } from "@/lib/admin-auth";

export default async function BackofficeLogicTestLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireBackofficeAuth();

  return children;
}
