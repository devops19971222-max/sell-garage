import { HISTORY_PREFIX } from "@/lib/backoffice-sections";
import { redirect } from "next/navigation";

/** Legacy portal history URL → top-level History section */
export default function LegacyPortalHistoryRedirect() {
  redirect(`${HISTORY_PREFIX}/login`);
}
