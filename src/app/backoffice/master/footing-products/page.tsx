import { redirect } from "next/navigation";

export default function AdminFootingProductsRedirectPage() {
  redirect("/backoffice/master/footing-prices");
}
