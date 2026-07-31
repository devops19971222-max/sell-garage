import { requireBackofficeAuth } from "@/lib/admin-auth";

export default async function BackofficeHistoryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireBackofficeAuth();

  return children;
}
