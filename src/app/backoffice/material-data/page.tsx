import { MATERIAL_DATA_PREFIX } from "@/lib/backoffice-sections";
import { redirect } from "next/navigation";

export default function MaterialDataAliasPage() {
  redirect(MATERIAL_DATA_PREFIX);
}
