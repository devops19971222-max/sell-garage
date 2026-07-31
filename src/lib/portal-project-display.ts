import { PORTAL_IMAGES } from "@/constants/portal-images";
import { PORTAL_PRODUCTS } from "@/constants/portal-products";

export function resolvePortalProjectProduct(productCode: string) {
  return PORTAL_PRODUCTS.find(
    (product) => product.productCode.toUpperCase() === productCode.toUpperCase(),
  );
}

export function resolvePortalProjectImage(productCode: string) {
  return resolvePortalProjectProduct(productCode)?.image ?? PORTAL_IMAGES.hero;
}

export function resolvePortalProjectProductName(productCode: string) {
  return resolvePortalProjectProduct(productCode)?.name ?? productCode;
}
