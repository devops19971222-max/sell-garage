import { PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import { redirect } from "next/navigation";

export default function PortalMgmtIndexPage() {
  redirect(`${PORTAL_MGMT_PREFIX}/quotes`);
}
