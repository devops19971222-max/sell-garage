import { HISTORY_PREFIX } from "@/lib/backoffice-sections";
import { redirect } from "next/navigation";

export default function BackofficeHistoryIndexPage() {
  redirect(`${HISTORY_PREFIX}/login`);
}
